import type { Album, Artist, ChartData, Genre, SearchResult, Track } from '@/types/music';
import {
  normalizeAlbum,
  normalizeArtist,
  normalizeChart,
  normalizeGenre,
  normalizeTrack,
} from '@/lib/deezer-normalize';

const TOP_INDONESIA_PLAYLIST_ID = 1116188761;

async function fetchProxy<T>(path: string): Promise<T> {
  const res = await fetch(`/api/deezer/${path}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Gagal memuat data (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function getGlobalChart(): Promise<ChartData> {
  const raw = await fetchProxy<unknown>('chart/0?limit=20');
  return normalizeChart(raw);
}

export async function getIndonesiaChart(): Promise<ChartData> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = await fetchProxy<any>(`playlist/${TOP_INDONESIA_PLAYLIST_ID}?limit=24`);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tracks: Track[] = Array.isArray(raw?.tracks?.data) ? raw.tracks.data.map((t: any) => normalizeTrack(t)) : [];

    if (tracks.length > 0) {
      const albumMap = new Map<number, Album>();
      const artistMap = new Map<number, Artist>();
      for (const track of tracks) {
        if (track.album.id && !albumMap.has(track.album.id)) {
          albumMap.set(track.album.id, {
            id: track.album.id,
            title: track.album.title,
            cover: track.album.cover,
            coverBig: track.album.coverBig,
            artist: { id: track.artist.id, name: track.artist.name },
          });
        }
        if (track.artist.id && !artistMap.has(track.artist.id)) {
          artistMap.set(track.artist.id, {
            id: track.artist.id,
            name: track.artist.name,
            picture: track.artist.picture,
          });
        }
      }
      return {
        tracks,
        albums: Array.from(albumMap.values()).slice(0, 8),
        artists: Array.from(artistMap.values()).slice(0, 8),
      };
    }
  } catch {
    // Fallback below if playlist unavailable
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fallback = await fetchProxy<any>('search/track?q=indonesia&limit=16');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tracks: Track[] = Array.isArray(fallback?.data) ? fallback.data.map((t: any) => normalizeTrack(t)) : [];
  return { tracks, albums: [], artists: [] };
}

export async function getGenres(): Promise<Genre[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw = await fetchProxy<any>('genre');
  const list: Genre[] = Array.isArray(raw?.data)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ? raw.data.map((g: any) => normalizeGenre(g)).filter((g: Genre) => g.id !== 0)
    : [];
  return list.slice(0, 12);
}

export async function getGenreChart(genreId: number): Promise<ChartData> {
  const raw = await fetchProxy<unknown>(`editorial/${genreId}/charts?limit=20`);
  return normalizeChart(raw);
}

export async function searchAll(query: string): Promise<SearchResult> {
  const encoded = encodeURIComponent(query.trim());
  if (!encoded) return { tracks: [], artists: [], albums: [] };

  const [tracksRaw, artistsRaw, albumsRaw] = await Promise.all([
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    fetchProxy<any>(`search/track?q=${encoded}&limit=12`),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    fetchProxy<any>(`search/artist?q=${encoded}&limit=6`),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    fetchProxy<any>(`search/album?q=${encoded}&limit=6`),
  ]);

  return {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tracks: Array.isArray(tracksRaw?.data) ? tracksRaw.data.map((t: any) => normalizeTrack(t)) : [],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    artists: Array.isArray(artistsRaw?.data) ? artistsRaw.data.map((a: any) => normalizeArtist(a)) : [],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    albums: Array.isArray(albumsRaw?.data) ? albumsRaw.data.map((a: any) => normalizeAlbum(a)) : [],
  };
}

export async function getTrack(id: number): Promise<Track> {
  const raw = await fetchProxy<unknown>(`track/${id}`);
  return normalizeTrack(raw);
}

export async function getAlbum(id: number): Promise<Album> {
  const raw = await fetchProxy<unknown>(`album/${id}`);
  return normalizeAlbum(raw);
}

export async function getArtist(id: number): Promise<Artist> {
  const raw = await fetchProxy<unknown>(`artist/${id}`);
  return normalizeArtist(raw);
}

export async function getArtistTopTracks(id: number): Promise<Track[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw = await fetchProxy<any>(`artist/${id}/top?limit=15`);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return Array.isArray(raw?.data) ? raw.data.map((t: any) => normalizeTrack(t)) : [];
}

export async function getArtistAlbums(id: number): Promise<Album[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw = await fetchProxy<any>(`artist/${id}/albums?limit=12`);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return Array.isArray(raw?.data) ? raw.data.map((a: any) => normalizeAlbum(a)) : [];
}
