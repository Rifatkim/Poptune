import type { SupabaseClient } from '@supabase/supabase-js';
import type { ArtistSnapshot, Playlist, TrackSnapshot } from '@/types/music';

export interface LibraryData {
  likedTracks: TrackSnapshot[];
  followedArtists: ArtistSnapshot[];
  playlists: Playlist[];
  recentPlays: TrackSnapshot[];
}

export interface LibraryRepository {
  loadAll(): Promise<LibraryData>;
  addLike(snapshot: TrackSnapshot): Promise<void>;
  removeLike(trackId: number): Promise<void>;
  followArtist(snapshot: ArtistSnapshot): Promise<void>;
  unfollowArtist(artistId: number): Promise<void>;
  createPlaylist(name: string, pigment: string): Promise<Playlist>;
  renamePlaylist(id: string, name: string, pigment?: string): Promise<void>;
  addTrackToPlaylist(playlistId: string, snapshot: TrackSnapshot, position: number): Promise<void>;
  removeTrackFromPlaylist(playlistId: string, trackId: number): Promise<void>;
  deletePlaylist(id: string): Promise<void>;
  recordRecentPlay(snapshot: TrackSnapshot): Promise<void>;
}

const LIKES_KEY = 'poptune_guest_likes';
const ARTISTS_KEY = 'poptune_guest_artists';
const PLAYLISTS_KEY = 'poptune_guest_playlists';
const RECENT_KEY = 'poptune_guest_recent';

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export class GuestLibraryRepository implements LibraryRepository {
  async loadAll(): Promise<LibraryData> {
    return {
      likedTracks: readJson<TrackSnapshot[]>(LIKES_KEY, []),
      followedArtists: readJson<ArtistSnapshot[]>(ARTISTS_KEY, []),
      playlists: readJson<Playlist[]>(PLAYLISTS_KEY, []),
      recentPlays: readJson<TrackSnapshot[]>(RECENT_KEY, []),
    };
  }

  async addLike(snapshot: TrackSnapshot): Promise<void> {
    const likes = readJson<TrackSnapshot[]>(LIKES_KEY, []);
    const next = [snapshot, ...likes.filter((t) => t.id !== snapshot.id)];
    writeJson(LIKES_KEY, next);
  }

  async removeLike(trackId: number): Promise<void> {
    const likes = readJson<TrackSnapshot[]>(LIKES_KEY, []);
    writeJson(LIKES_KEY, likes.filter((t) => t.id !== trackId));
  }

  async followArtist(snapshot: ArtistSnapshot): Promise<void> {
    const artists = readJson<ArtistSnapshot[]>(ARTISTS_KEY, []);
    const next = [snapshot, ...artists.filter((a) => a.id !== snapshot.id)];
    writeJson(ARTISTS_KEY, next);
  }

  async unfollowArtist(artistId: number): Promise<void> {
    const artists = readJson<ArtistSnapshot[]>(ARTISTS_KEY, []);
    writeJson(ARTISTS_KEY, artists.filter((a) => a.id !== artistId));
  }

  async createPlaylist(name: string, pigment: string): Promise<Playlist> {
    const now = new Date().toISOString();
    const playlist: Playlist = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      pigment,
      tracks: [],
      createdAt: now,
      updatedAt: now,
    };
    const all = readJson<Playlist[]>(PLAYLISTS_KEY, []);
    writeJson(PLAYLISTS_KEY, [playlist, ...all]);
    return playlist;
  }

  async renamePlaylist(id: string, name: string, pigment?: string): Promise<void> {
    const all = readJson<Playlist[]>(PLAYLISTS_KEY, []);
    const now = new Date().toISOString();
    writeJson(
      PLAYLISTS_KEY,
      all.map((p) => (p.id === id ? { ...p, name, pigment: pigment ?? p.pigment, updatedAt: now } : p)),
    );
  }

  async addTrackToPlaylist(playlistId: string, snapshot: TrackSnapshot): Promise<void> {
    const all = readJson<Playlist[]>(PLAYLISTS_KEY, []);
    const now = new Date().toISOString();
    writeJson(
      PLAYLISTS_KEY,
      all.map((p) => {
        if (p.id !== playlistId) return p;
        if (p.tracks.some((t) => t.id === snapshot.id)) return p;
        return { ...p, tracks: [...p.tracks, snapshot], updatedAt: now };
      }),
    );
  }

  async removeTrackFromPlaylist(playlistId: string, trackId: number): Promise<void> {
    const all = readJson<Playlist[]>(PLAYLISTS_KEY, []);
    const now = new Date().toISOString();
    writeJson(
      PLAYLISTS_KEY,
      all.map((p) =>
        p.id === playlistId
          ? { ...p, tracks: p.tracks.filter((t) => t.id !== trackId), updatedAt: now }
          : p,
      ),
    );
  }

  async deletePlaylist(id: string): Promise<void> {
    const all = readJson<Playlist[]>(PLAYLISTS_KEY, []);
    writeJson(PLAYLISTS_KEY, all.filter((p) => p.id !== id));
  }

  async recordRecentPlay(snapshot: TrackSnapshot): Promise<void> {
    const recent = readJson<TrackSnapshot[]>(RECENT_KEY, []);
    const next = [snapshot, ...recent.filter((t) => t.id !== snapshot.id)].slice(0, 15);
    writeJson(RECENT_KEY, next);
  }
}

export class SupabaseLibraryRepository implements LibraryRepository {
  constructor(
    private client: SupabaseClient,
    private userId: string,
  ) {}

  async loadAll(): Promise<LibraryData> {
    const [likesRes, artistsRes, playlistsRes, recentRes] = await Promise.all([
      this.client
        .from('liked_tracks')
        .select('track_snapshot')
        .eq('user_id', this.userId)
        .order('liked_at', { ascending: false }),
      this.client
        .from('followed_artists')
        .select('artist_snapshot')
        .eq('user_id', this.userId)
        .order('followed_at', { ascending: false }),
      this.client
        .from('playlists')
        .select('id, name, pigment, created_at, updated_at, playlist_tracks(position, track_snapshot)')
        .eq('owner_id', this.userId)
        .order('updated_at', { ascending: false }),
      this.client
        .from('recent_plays')
        .select('track_snapshot')
        .eq('user_id', this.userId)
        .order('played_at', { ascending: false })
        .limit(20),
    ]);

    if (likesRes.error) throw likesRes.error;
    if (playlistsRes.error) throw playlistsRes.error;
    if (recentRes.error) throw recentRes.error;
    if (artistsRes.error && artistsRes.error.code !== '42P01') throw artistsRes.error;

    const likedTracks = (likesRes.data ?? []).map((r) => r.track_snapshot as TrackSnapshot);
    const followedArtists = (artistsRes.data ?? []).map((r) => r.artist_snapshot as ArtistSnapshot);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const playlists: Playlist[] = (playlistsRes.data ?? []).map((row: any) => {
      const tracks = Array.isArray(row.playlist_tracks)
        ? [...row.playlist_tracks]
            .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
            .map((pt) => pt.track_snapshot as TrackSnapshot)
        : [];
      return {
        id: row.id as string,
        name: row.name as string,
        pigment: row.pigment as string,
        tracks,
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      };
    });

    const seen = new Set<number>();
    const recentPlays: TrackSnapshot[] = [];
    for (const row of recentRes.data ?? []) {
      const snap = row.track_snapshot as TrackSnapshot;
      if (!seen.has(snap.id)) {
        seen.add(snap.id);
        recentPlays.push(snap);
      }
      if (recentPlays.length >= 15) break;
    }

    return { likedTracks, followedArtists, playlists, recentPlays };
  }

  async addLike(snapshot: TrackSnapshot): Promise<void> {
    const { error } = await this.client.from('liked_tracks').upsert(
      {
        user_id: this.userId,
        deezer_track_id: snapshot.id,
        track_snapshot: snapshot,
      },
      { onConflict: 'user_id,deezer_track_id', ignoreDuplicates: true },
    );
    if (error) throw error;
  }

  async removeLike(trackId: number): Promise<void> {
    const { error } = await this.client
      .from('liked_tracks')
      .delete()
      .eq('user_id', this.userId)
      .eq('deezer_track_id', trackId);
    if (error) throw error;
  }

  async followArtist(snapshot: ArtistSnapshot): Promise<void> {
    const { error } = await this.client.from('followed_artists').upsert(
      {
        user_id: this.userId,
        deezer_artist_id: snapshot.id,
        artist_snapshot: snapshot,
      },
      { onConflict: 'user_id,deezer_artist_id', ignoreDuplicates: true },
    );
    if (error) throw error;
  }

  async unfollowArtist(artistId: number): Promise<void> {
    const { error } = await this.client
      .from('followed_artists')
      .delete()
      .eq('user_id', this.userId)
      .eq('deezer_artist_id', artistId);
    if (error) throw error;
  }

  async createPlaylist(name: string, pigment: string): Promise<Playlist> {
    const { data, error } = await this.client
      .from('playlists')
      .insert({ owner_id: this.userId, name, pigment })
      .select('id, name, pigment, created_at, updated_at')
      .single();
    if (error || !data) throw error ?? new Error('Gagal membuat playlist');
    return {
      id: data.id as string,
      name: data.name as string,
      pigment: data.pigment as string,
      tracks: [],
      createdAt: data.created_at as string,
      updatedAt: data.updated_at as string,
    };
  }

  async renamePlaylist(id: string, name: string, pigment?: string): Promise<void> {
    const patch: Record<string, string> = { name, updated_at: new Date().toISOString() };
    if (pigment) patch.pigment = pigment;
    const { error } = await this.client
      .from('playlists')
      .update(patch)
      .eq('id', id)
      .eq('owner_id', this.userId);
    if (error) throw error;
  }

  async addTrackToPlaylist(playlistId: string, snapshot: TrackSnapshot, position: number): Promise<void> {
    const { error } = await this.client.from('playlist_tracks').insert({
      playlist_id: playlistId,
      deezer_track_id: snapshot.id,
      position,
      track_snapshot: snapshot,
    });
    if (error) throw error;
  }

  async removeTrackFromPlaylist(playlistId: string, trackId: number): Promise<void> {
    const { error } = await this.client
      .from('playlist_tracks')
      .delete()
      .eq('playlist_id', playlistId)
      .eq('deezer_track_id', trackId);
    if (error) throw error;
  }

  async deletePlaylist(id: string): Promise<void> {
    const { error } = await this.client
      .from('playlists')
      .delete()
      .eq('id', id)
      .eq('owner_id', this.userId);
    if (error) throw error;
  }

  async recordRecentPlay(snapshot: TrackSnapshot): Promise<void> {
    const { error } = await this.client.from('recent_plays').insert({
      user_id: this.userId,
      deezer_track_id: snapshot.id,
      track_snapshot: snapshot,
    });
    if (error) throw error;
  }
}
