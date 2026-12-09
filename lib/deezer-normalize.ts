import type { Album, Artist, ChartData, Genre, Track } from '@/types/music';

const PLACEHOLDER_COVER = '/cover-placeholder.svg';

export class DeezerApiError extends Error {
  code: number;

  constructor(message: string, code: number) {
    super(message);
    this.name = 'DeezerApiError';
    this.code = code;
  }
}

interface RawErrorPayload {
  error?: {
    type?: string;
    message?: string;
    code?: number;
  };
}

export function assertNoDeezerError(payload: unknown): void {
  if (payload && typeof payload === 'object' && 'error' in payload) {
    const err = (payload as RawErrorPayload).error;
    if (err && typeof err === 'object') {
      throw new DeezerApiError(err.message || 'Deezer upstream error', err.code ?? 500);
    }
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeArtist(raw: any): Artist {
  return {
    id: Number(raw?.id ?? 0),
    name: String(raw?.name ?? 'Artis tidak dikenal'),
    picture: String(raw?.picture_big || raw?.picture_medium || raw?.picture || PLACEHOLDER_COVER),
    nbFan: typeof raw?.nb_fan === 'number' ? raw.nb_fan : undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeTrack(raw: any, fallbackAlbum?: Pick<Album, 'id' | 'title' | 'cover' | 'coverBig'>): Track {
  const cover = String(
    raw?.album?.cover_medium ||
      raw?.album?.cover ||
      fallbackAlbum?.cover ||
      PLACEHOLDER_COVER,
  );
  const coverBig = String(
    raw?.album?.cover_big ||
      raw?.album?.cover_xl ||
      raw?.album?.cover_medium ||
      fallbackAlbum?.coverBig ||
      cover,
  );

  return {
    id: Number(raw?.id ?? 0),
    title: String(raw?.title ?? 'Tanpa Judul'),
    duration: Number(raw?.duration ?? 30),
    previewUrl: typeof raw?.preview === 'string' ? raw.preview : '',
    artist: {
      id: Number(raw?.artist?.id ?? 0),
      name: String(raw?.artist?.name ?? 'Artis tidak dikenal'),
      picture: String(raw?.artist?.picture_medium || raw?.artist?.picture || PLACEHOLDER_COVER),
    },
    album: {
      id: Number(raw?.album?.id ?? fallbackAlbum?.id ?? 0),
      title: String(raw?.album?.title ?? fallbackAlbum?.title ?? 'Single'),
      cover,
      coverBig,
    },
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeAlbum(raw: any): Album {
  const cover = String(raw?.cover_medium || raw?.cover || PLACEHOLDER_COVER);
  const coverBig = String(raw?.cover_big || raw?.cover_xl || cover);
  const baseAlbum = {
    id: Number(raw?.id ?? 0),
    title: String(raw?.title ?? 'Album'),
    cover,
    coverBig,
  };

  const tracks = Array.isArray(raw?.tracks?.data)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ? raw.tracks.data.map((t: any) => normalizeTrack(t, baseAlbum))
    : undefined;

  return {
    ...baseAlbum,
    releaseDate: typeof raw?.release_date === 'string' ? raw.release_date : undefined,
    artist: raw?.artist
      ? { id: Number(raw.artist.id ?? 0), name: String(raw.artist.name ?? 'Artis') }
      : undefined,
    tracks,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeGenre(raw: any): Genre {
  return {
    id: Number(raw?.id ?? 0),
    name: String(raw?.name ?? 'Genre'),
    picture: String(raw?.picture_medium || raw?.picture || PLACEHOLDER_COVER),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeChart(raw: any): ChartData {
  return {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tracks: Array.isArray(raw?.tracks?.data) ? raw.tracks.data.map((t: any) => normalizeTrack(t)) : [],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    albums: Array.isArray(raw?.albums?.data) ? raw.albums.data.map((a: any) => normalizeAlbum(a)) : [],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    artists: Array.isArray(raw?.artists?.data) ? raw.artists.data.map((a: any) => normalizeArtist(a)) : [],
  };
}
