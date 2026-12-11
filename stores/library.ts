'use client';

import { create } from 'zustand';
import {
  GuestLibraryRepository,
  SupabaseLibraryRepository,
  type LibraryRepository,
} from '@/lib/library-repository';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth';
import { useToastStore } from '@/stores/toast';
import {
  toArtistSnapshot,
  toTrackSnapshot,
  type Artist,
  type ArtistSnapshot,
  type Playlist,
  type Track,
  type TrackSnapshot,
} from '@/types/music';

interface PendingDelete {
  playlist: Playlist;
  index: number;
  timer: ReturnType<typeof setTimeout>;
}

const pendingDeletes = new Map<string, PendingDelete>();
let activeRepo: LibraryRepository = new GuestLibraryRepository();

interface LibraryState {
  likedTracks: TrackSnapshot[];
  followedArtists: ArtistSnapshot[];
  playlists: Playlist[];
  recentPlays: TrackSnapshot[];
  hydrated: boolean;
  setRepository: (repo: LibraryRepository) => void;
  load: (mode: 'guest' | 'authenticated', userId?: string) => Promise<void>;
  isLiked: (trackId: number) => boolean;
  toggleLike: (track: Track) => Promise<void>;
  isFollowingArtist: (artistId: number) => boolean;
  toggleFollowArtist: (artist: Pick<Artist, 'id' | 'name' | 'picture'>) => Promise<void>;
  createPlaylist: (name: string, pigment: string) => Promise<Playlist | { error: string }>;
  renamePlaylist: (id: string, name: string, pigment?: string) => Promise<{ error?: string }>;
  addTrackToPlaylist: (
    playlistId: string,
    track: Track,
    onViewPlaylist?: (playlistId: string) => void,
  ) => Promise<'added' | 'duplicate' | 'error'>;
  removeTrackFromPlaylist: (playlistId: string, trackId: number) => Promise<void>;
  deletePlaylistWithUndo: (playlistId: string, onNavigateAway?: () => void) => void;
  recordRecentPlay: (track: Track) => Promise<void>;
  flushPendingDeletes: () => Promise<void>;
  reset: () => void;
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  likedTracks: [],
  followedArtists: [],
  playlists: [],
  recentPlays: [],
  hydrated: false,

  setRepository: (repo) => {
    activeRepo = repo;
  },

  load: async (mode, userId) => {
    if (mode === 'authenticated' && userId) {
      const client = createSupabaseBrowserClient();
      activeRepo = client
        ? new SupabaseLibraryRepository(client, userId)
        : new GuestLibraryRepository();
    } else {
      activeRepo = new GuestLibraryRepository();
    }

    try {
      const data = await activeRepo.loadAll();
      set({
        likedTracks: data.likedTracks,
        followedArtists: data.followedArtists,
        playlists: data.playlists.filter((p) => !pendingDeletes.has(p.id)),
        recentPlays: data.recentPlays,
        hydrated: true,
      });
    } catch {
      set({ hydrated: true });
    }
  },

  isLiked: (trackId) => get().likedTracks.some((t) => t.id === trackId),

  isFollowingArtist: (artistId) => get().followedArtists.some((a) => a.id === artistId),

  toggleFollowArtist: async (artist) => {
    if (useAuthStore.getState().status !== 'authenticated') {
      useAuthStore.getState().requestGuestNudge();
      return;
    }

    const prev = get().followedArtists;
    const already = prev.some((a) => a.id === artist.id);
    const snapshot = toArtistSnapshot(artist);

    if (already) {
      set({ followedArtists: prev.filter((a) => a.id !== artist.id) });
    } else {
      set({ followedArtists: [snapshot, ...prev] });
    }

    try {
      if (already) {
        await activeRepo.unfollowArtist(artist.id);
      } else {
        await activeRepo.followArtist(snapshot);
      }
    } catch {
      set({ followedArtists: prev });
      useToastStore.getState().show({
        variant: 'danger',
        message: 'Coba lagi',
      });
    }
  },

  toggleLike: async (track) => {
    if (useAuthStore.getState().status !== 'authenticated') {
      useAuthStore.getState().requestGuestNudge();
      return;
    }

    const prevLikes = get().likedTracks;
    const alreadyLiked = prevLikes.some((t) => t.id === track.id);
    const snapshot = toTrackSnapshot(track);

    // Optimistic update (flow.md Section 5: no toast on success)
    if (alreadyLiked) {
      set({ likedTracks: prevLikes.filter((t) => t.id !== track.id) });
    } else {
      set({ likedTracks: [snapshot, ...prevLikes] });
    }

    try {
      if (alreadyLiked) {
        await activeRepo.removeLike(track.id);
      } else {
        await activeRepo.addLike(snapshot);
      }
    } catch {
      set({ likedTracks: prevLikes });
      useToastStore.getState().show({
        variant: 'danger',
        message: 'Coba lagi',
      });
    }
  },

  createPlaylist: async (rawName, pigment) => {
    if (useAuthStore.getState().status !== 'authenticated') {
      useAuthStore.getState().requestGuestNudge();
      return { error: 'Masuk terlebih dahulu untuk membuat playlist.' };
    }

    const name = rawName.trim();
    if (!name) {
      return { error: 'Nama playlist tidak boleh kosong' };
    }
    if (name.length > 80) {
      return { error: 'Nama playlist maksimal 80 karakter' };
    }

    try {
      const playlist = await activeRepo.createPlaylist(name, pigment || '#FFD23F');
      set((state) => ({ playlists: [playlist, ...state.playlists] }));
      useAuthStore.getState().requestGuestNudge();
      useToastStore.getState().show({
        variant: 'ok',
        message: `Playlist "${name}" dibuat`,
      });
      return playlist;
    } catch {
      useToastStore.getState().show({ variant: 'danger', message: 'Gagal membuat playlist' });
      return { error: 'Gagal membuat playlist. Coba lagi.' };
    }
  },

  renamePlaylist: async (id, rawName, pigment) => {
    const name = rawName.trim();
    if (!name) {
      return { error: 'Nama playlist tidak boleh kosong' };
    }
    const prev = get().playlists;
    const now = new Date().toISOString();
    set({
      playlists: prev.map((p) =>
        p.id === id ? { ...p, name, pigment: pigment ?? p.pigment, updatedAt: now } : p,
      ),
    });

    try {
      await activeRepo.renamePlaylist(id, name, pigment);
      useToastStore.getState().show({ variant: 'ok', message: 'Playlist diperbarui' });
      return {};
    } catch {
      set({ playlists: prev });
      return { error: 'Gagal memperbarui playlist' };
    }
  },

  addTrackToPlaylist: async (playlistId, track, onViewPlaylist) => {
    if (useAuthStore.getState().status !== 'authenticated') {
      useAuthStore.getState().requestGuestNudge();
      return 'error';
    }

    const playlist = get().playlists.find((p) => p.id === playlistId);
    if (!playlist) return 'error';

    if (playlist.tracks.some((t) => t.id === track.id)) {
      useToastStore.getState().show({
        variant: 'info',
        message: 'Sudah ada di playlist ini',
      });
      return 'duplicate';
    }

    const snapshot = toTrackSnapshot(track);
    const prev = get().playlists;
    const position = playlist.tracks.length;

    set({
      playlists: prev.map((p) =>
        p.id === playlistId
          ? { ...p, tracks: [...p.tracks, snapshot], updatedAt: new Date().toISOString() }
          : p,
      ),
    });

    try {
      await activeRepo.addTrackToPlaylist(playlistId, snapshot, position);
      useToastStore.getState().show({
        variant: 'ok',
        message: `Ditambahkan ke ${playlist.name}`,
        action: {
          label: 'Lihat',
          onClick: () => {
            if (onViewPlaylist) {
              onViewPlaylist(playlistId);
            } else if (typeof window !== 'undefined') {
              window.location.assign(`/playlist/${playlistId}`);
            }
          },
        },
      });
      return 'added';
    } catch {
      set({ playlists: prev });
      useToastStore.getState().show({ variant: 'danger', message: 'Coba lagi' });
      return 'error';
    }
  },

  removeTrackFromPlaylist: async (playlistId, trackId) => {
    const prev = get().playlists;
    set({
      playlists: prev.map((p) =>
        p.id === playlistId
          ? { ...p, tracks: p.tracks.filter((t) => t.id !== trackId), updatedAt: new Date().toISOString() }
          : p,
      ),
    });

    try {
      await activeRepo.removeTrackFromPlaylist(playlistId, trackId);
      useToastStore.getState().show({ variant: 'info', message: 'Lagu dihapus dari playlist' });
    } catch {
      set({ playlists: prev });
      useToastStore.getState().show({ variant: 'danger', message: 'Gagal menghapus lagu' });
    }
  },

  deletePlaylistWithUndo: (playlistId, onNavigateAway) => {
    // Guard against double-click while already pending delete
    if (pendingDeletes.has(playlistId)) return;

    const playlists = get().playlists;
    const index = playlists.findIndex((p) => p.id === playlistId);
    if (index === -1) return;

    const target = playlists[index];
    set({ playlists: playlists.filter((p) => p.id !== playlistId) });
    onNavigateAway?.();

    const timer = setTimeout(async () => {
      pendingDeletes.delete(playlistId);
      try {
        await activeRepo.deletePlaylist(playlistId);
      } catch {
        // Restore on permanent delete failure
        set((state) => {
          if (state.playlists.some((p) => p.id === target.id)) return state;
          const next = [...state.playlists];
          next.splice(Math.min(index, next.length), 0, target);
          return { playlists: next };
        });
        useToastStore.getState().show({ variant: 'danger', message: 'Gagal menghapus playlist' });
      }
    }, 5000);

    pendingDeletes.set(playlistId, { playlist: target, index, timer });

    useToastStore.getState().show({
      variant: 'danger',
      message: `Playlist "${target.name}" dihapus`,
      durationMs: 5000,
      action: {
        label: 'Urungkan',
        onClick: () => {
          const pending = pendingDeletes.get(playlistId);
          if (!pending) return;
          clearTimeout(pending.timer);
          pendingDeletes.delete(playlistId);
          set((state) => {
            if (state.playlists.some((p) => p.id === pending.playlist.id)) return state;
            const next = [...state.playlists];
            next.splice(Math.min(pending.index, next.length), 0, pending.playlist);
            return { playlists: next };
          });
        },
      },
    });
  },

  recordRecentPlay: async (track) => {
    const snapshot = toTrackSnapshot(track);
    set((state) => ({
      recentPlays: [snapshot, ...state.recentPlays.filter((t) => t.id !== snapshot.id)].slice(0, 15),
    }));
    try {
      await activeRepo.recordRecentPlay(snapshot);
    } catch {
      // Non-critical telemetry; keep in-memory state
    }
  },

  flushPendingDeletes: async () => {
    const entries = Array.from(pendingDeletes.entries());
    pendingDeletes.clear();
    await Promise.all(
      entries.map(async ([id, pending]) => {
        clearTimeout(pending.timer);
        try {
          await activeRepo.deletePlaylist(id);
        } catch {
          // Ignore best-effort flush error
        }
      }),
    );
  },

  reset: () => {
    pendingDeletes.forEach((p) => clearTimeout(p.timer));
    pendingDeletes.clear();
    activeRepo = new GuestLibraryRepository();
    set({ likedTracks: [], followedArtists: [], playlists: [], recentPlays: [], hydrated: false });
  },
}));
