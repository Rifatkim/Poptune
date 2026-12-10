import type { Album, Artist, ChartData, Genre, Track } from '@/types/music';
import {
  assertNoDeezerError,
  normalizeChart,
  normalizeGenre,
  normalizeTrack,
} from '@/lib/deezer-normalize';

const TOP_INDONESIA_PLAYLIST_ID = 1116188761;

async function fetchDeezerUpstream<T>(path: string, revalidate = 3600): Promise<T | null> {
  try {
    const res = await fetch(`https://api.deezer.com/${path}`, {
      next: { revalidate },
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const json = await res.json();
    assertNoDeezerError(json);
    return json as T;
  } catch {
    return null;
  }
}

export async function getInitialHomeData(): Promise<{
  indonesia?: ChartData;
  global?: ChartData;
  genres?: Genre[];
}> {
  const [idRaw, globalRaw, genreRaw] = await Promise.all([
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    fetchDeezerUpstream<any>(`playlist/${TOP_INDONESIA_PLAYLIST_ID}?limit=24`, 3600),
    fetchDeezerUpstream<unknown>('chart/0?limit=20', 3600),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    fetchDeezerUpstream<any>('genre', 3600),
  ]);

  let indonesia: ChartData | undefined;
  if (idRaw && Array.isArray(idRaw?.tracks?.data) && idRaw.tracks.data.length > 0) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tracks: Track[] = idRaw.tracks.data.map((t: any) => normalizeTrack(t));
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
    indonesia = {
      tracks,
      albums: Array.from(albumMap.values()).slice(0, 8),
      artists: Array.from(artistMap.values()).slice(0, 8),
    };
  }

  const global = globalRaw ? normalizeChart(globalRaw) : undefined;
  const genres: Genre[] | undefined = Array.isArray(genreRaw?.data)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ? genreRaw.data.map((g: any) => normalizeGenre(g)).filter((g: Genre) => g.id !== 0).slice(0, 12)
    : undefined;

  return { indonesia, global, genres };
}
