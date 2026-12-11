import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth';
import { useLibraryStore } from '@/stores/library';
import { useToastStore } from '@/stores/toast';
import { SupabaseLibraryRepository, type LibraryRepository } from '@/lib/library-repository';
import { toTrackSnapshot, type Track } from '@/types/music';

const sampleTrack: Track = {
  id: 101,
  title: 'Evaluasi',
  duration: 194,
  previewUrl: 'https://cdnt-preview.dzcdn.net/101.mp3',
  artist: { id: 1, name: 'Hindia', picture: '/cover-placeholder.svg' },
  album: {
    id: 10,
    title: 'Menari Dengan Bayangan',
    cover: '/cover-placeholder.svg',
    coverBig: '/cover-placeholder.svg',
  },
};

describe('Auth, Guest Mode, and Undo-Safe Library Store', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.localStorage.clear();
    useToastStore.getState().clearAll();
    useAuthStore.getState().reset();
    useLibraryStore.getState().reset();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('degrades gracefully when Supabase env vars are missing and supports Guest Mode (Review Focus #3)', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');

    expect(isSupabaseConfigured()).toBe(false);
    expect(createSupabaseBrowserClient()).toBeNull();

    await expect(useAuthStore.getState().hydrate()).resolves.toBeUndefined();
    expect(useAuthStore.getState().status).toBe('unauthenticated');

    useAuthStore.getState().enterGuestMode();
    expect(useAuthStore.getState().status).toBe('guest');
    expect(window.localStorage.getItem('poptune_guest_mode')).toBe('1');
  });

  it('updates likes optimistically with no success toast and rolls back with error toast on failure', async () => {
    useAuthStore.setState({
      status: 'authenticated',
      user: { id: 'user-1', email: 'u@test.com', displayName: 'User' },
    });
    await useLibraryStore.getState().load('guest');
    await useLibraryStore.getState().toggleLike(sampleTrack);

    expect(useLibraryStore.getState().isLiked(sampleTrack.id)).toBe(true);
    expect(useToastStore.getState().toasts).toHaveLength(0);

    const failingRepo: LibraryRepository = {
      loadAll: async () => ({ likedTracks: [], followedArtists: [], playlists: [], recentPlays: [] }),
      addLike: async () => {
        throw new Error('network');
      },
      removeLike: async () => {
        throw new Error('network');
      },
      followArtist: async () => {},
      unfollowArtist: async () => {},
      createPlaylist: async () => {
        throw new Error('network');
      },
      renamePlaylist: async () => {
        throw new Error('network');
      },
      addTrackToPlaylist: async () => {},
      removeTrackFromPlaylist: async () => {},
      deletePlaylist: async () => {},
      recordRecentPlay: async () => {},
    };

    useLibraryStore.getState().setRepository(failingRepo);
    await useLibraryStore.getState().toggleLike(sampleTrack);

    expect(useLibraryStore.getState().isLiked(sampleTrack.id)).toBe(true);
    expect(useToastStore.getState().toasts.at(-1)?.message).toBe('Coba lagi');
    expect(useToastStore.getState().toasts.at(-1)?.variant).toBe('danger');
  });

  it('validates empty playlist names and guards duplicate track additions', async () => {
    useAuthStore.setState({
      status: 'authenticated',
      user: { id: 'user-1', email: 'u@test.com', displayName: 'User' },
    });
    await useLibraryStore.getState().load('guest');

    const bad = await useLibraryStore.getState().createPlaylist('   ', '#FFD23F');
    expect('error' in bad).toBe(true);

    const created = await useLibraryStore.getState().createPlaylist('Sore Santai', '#FFD23F');
    expect('id' in created).toBe(true);
    if (!('id' in created)) return;

    const first = await useLibraryStore.getState().addTrackToPlaylist(created.id, sampleTrack);
    expect(first).toBe('added');
    expect(useToastStore.getState().toasts.at(-1)?.message).toBe('Ditambahkan ke Sore Santai');
    expect(useToastStore.getState().toasts.at(-1)?.action?.label).toBe('Lihat');

    const dup = await useLibraryStore.getState().addTrackToPlaylist(created.id, sampleTrack);
    expect(dup).toBe('duplicate');
    expect(useToastStore.getState().toasts.at(-1)?.message).toBe('Sudah ada di playlist ini');
  });

  it('handles concurrent playlist deletions and 5s Undo without losing siblings or double-deleting (Review Focus #4)', async () => {
    const deletedIds: string[] = [];
    const memoryRepo: LibraryRepository = {
      loadAll: async () => ({ likedTracks: [], followedArtists: [], playlists: [], recentPlays: [] }),
      addLike: async () => {},
      removeLike: async () => {},
      followArtist: async () => {},
      unfollowArtist: async () => {},
      createPlaylist: async (name, pigment) => ({
        id: `pl-${name}`,
        name,
        pigment,
        tracks: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }),
      renamePlaylist: async () => {},
      addTrackToPlaylist: async () => {},
      removeTrackFromPlaylist: async () => {},
      deletePlaylist: async (id) => {
        deletedIds.push(id);
      },
      recordRecentPlay: async () => {},
    };

    useAuthStore.setState({
      status: 'authenticated',
      user: { id: 'user-1', email: 'u@test.com', displayName: 'User' },
    });
    useLibraryStore.getState().setRepository(memoryRepo);
    const p1 = await useLibraryStore.getState().createPlaylist('Satu', '#FFD23F');
    const p2 = await useLibraryStore.getState().createPlaylist('Dua', '#FF5C8A');
    if (!('id' in p1) || !('id' in p2)) throw new Error('expected playlists');

    useLibraryStore.getState().deletePlaylistWithUndo(p1.id);
    // Double delete of same id must be ignored cleanly
    useLibraryStore.getState().deletePlaylistWithUndo(p1.id);
    useLibraryStore.getState().deletePlaylistWithUndo(p2.id);

    expect(useLibraryStore.getState().playlists).toHaveLength(0);

    // Undo p2 while p1 timer continues ticking
    const p2Toast = useToastStore.getState().toasts.find((t) => t.message === 'Playlist "Dua" dihapus');
    expect(p2Toast?.action?.label).toBe('Urungkan');
    p2Toast?.action?.onClick();

    expect(useLibraryStore.getState().playlists.map((p) => p.id)).toEqual([p2.id]);

    // Advance 5000ms -> only p1 commits to repo, once
    await vi.advanceTimersByTimeAsync(5000);
    expect(deletedIds).toEqual([p1.id]);
    expect(useLibraryStore.getState().playlists.map((p) => p.id)).toEqual([p2.id]);
  });

  it('uses ignoreDuplicates on Supabase liked_tracks upsert to avoid RLS UPDATE violation (Review Important #3)', async () => {
    const upsertMock = vi.fn().mockResolvedValue({ error: null });
    const fakeClient = {
      from: vi.fn().mockReturnValue({ upsert: upsertMock }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any;

    const repo = new SupabaseLibraryRepository(fakeClient, 'user-1');
    await repo.addLike(toTrackSnapshot(sampleTrack));

    expect(upsertMock).toHaveBeenCalledWith(
      expect.objectContaining({ user_id: 'user-1', deezer_track_id: sampleTrack.id }),
      expect.objectContaining({ onConflict: 'user_id,deezer_track_id', ignoreDuplicates: true }),
    );
  });

  it('excludes pending-delete playlists when reloading library before timer expires (Review Important #4)', async () => {
    useAuthStore.setState({
      status: 'authenticated',
      user: { id: 'user-1', email: 'u@test.com', displayName: 'User' },
    });
    await useLibraryStore.getState().load('guest');
    const pl = await useLibraryStore.getState().createPlaylist('Akan Dihapus', '#FFD23F');
    if (!('id' in pl)) throw new Error('expected playlist');

    useLibraryStore.getState().deletePlaylistWithUndo(pl.id);
    // Simulate reload before 5s timer finishes
    await useLibraryStore.getState().load('guest');
    expect(useLibraryStore.getState().playlists.some((p) => p.id === pl.id)).toBe(false);
  });

  it('triggers login popup and blocks mutations when Guest Mode tries to like or create playlist', async () => {
    useAuthStore.setState({ status: 'guest', user: null, guestNudgeOpen: false });
    await useLibraryStore.getState().load('guest');

    await useLibraryStore.getState().toggleLike(sampleTrack);
    expect(useLibraryStore.getState().likedTracks).toHaveLength(0);
    expect(useAuthStore.getState().guestNudgeOpen).toBe(true);

    useAuthStore.getState().dismissGuestNudge();
    const res = await useLibraryStore.getState().createPlaylist('Tamu Playlist', '#FFD23F');
    expect('error' in res).toBe(true);
    expect(useLibraryStore.getState().playlists).toHaveLength(0);
    expect(useAuthStore.getState().guestNudgeOpen).toBe(true);
  });

  it('follows and unfollows artist when authenticated, and triggers guest popup when guest', async () => {
    useAuthStore.setState({ status: 'guest', user: null, guestNudgeOpen: false });
    await useLibraryStore.getState().load('guest');

    await useLibraryStore.getState().toggleFollowArtist({ id: 77, name: 'Hindia', picture: '/cover.jpg' });
    expect(useLibraryStore.getState().followedArtists).toHaveLength(0);
    expect(useAuthStore.getState().guestNudgeOpen).toBe(true);

    useAuthStore.setState({
      status: 'authenticated',
      user: { id: 'user-1', email: 'u@test.com', displayName: 'User' },
      guestNudgeOpen: false,
    });
    await useLibraryStore.getState().toggleFollowArtist({ id: 77, name: 'Hindia', picture: '/cover.jpg' });
    expect(useLibraryStore.getState().isFollowingArtist(77)).toBe(true);

    await useLibraryStore.getState().toggleFollowArtist({ id: 77, name: 'Hindia', picture: '/cover.jpg' });
    expect(useLibraryStore.getState().isFollowingArtist(77)).toBe(false);
  });
});
