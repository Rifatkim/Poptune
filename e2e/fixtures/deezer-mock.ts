import type { Page } from '@playwright/test';

// Generate a valid 5-second silent 8kHz 8-bit mono WAV data URI so playback stays on the active track during E2E
function makeSilentWavDataUri(seconds = 5): string {
  const sampleRate = 8000;
  const numSamples = sampleRate * seconds;
  const buffer = Buffer.alloc(44 + numSamples, 128);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples, 4);
  buffer.write('WAVEfmt ', 8);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate, 28);
  buffer.writeUInt16LE(1, 32);
  buffer.writeUInt16LE(8, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples, 40);
  return `data:audio/wav;base64,${buffer.toString('base64')}`;
}

const SILENT_WAV = makeSilentWavDataUri(5);

const MOCK_TRACKS = [
  {
    id: 3001,
    title: 'Rumah Ke Rumah',
    duration: 210,
    preview: SILENT_WAV,
    artist: { id: 701, name: 'Hindia', picture_medium: '/cover-placeholder.svg', picture_big: '/cover-placeholder.svg', nb_fan: 420000 },
    album: { id: 801, title: 'Menari Dengan Bayangan', cover_medium: '/cover-placeholder.svg', cover_big: '/cover-placeholder.svg' },
  },
  {
    id: 3002,
    title: 'Secukupnya',
    duration: 205,
    preview: SILENT_WAV,
    artist: { id: 701, name: 'Hindia', picture_medium: '/cover-placeholder.svg', picture_big: '/cover-placeholder.svg', nb_fan: 420000 },
    album: { id: 801, title: 'Menari Dengan Bayangan', cover_medium: '/cover-placeholder.svg', cover_big: '/cover-placeholder.svg' },
  },
  {
    id: 3003,
    title: 'Sial',
    duration: 243,
    preview: SILENT_WAV,
    artist: { id: 702, name: 'Mahalini', picture_medium: '/cover-placeholder.svg', picture_big: '/cover-placeholder.svg', nb_fan: 510000 },
    album: { id: 802, title: 'Fabula', cover_medium: '/cover-placeholder.svg', cover_big: '/cover-placeholder.svg' },
  },
  {
    id: 3004,
    title: 'Hati-Hati di Jalan',
    duration: 242,
    preview: SILENT_WAV,
    artist: { id: 703, name: 'Tulus', picture_medium: '/cover-placeholder.svg', picture_big: '/cover-placeholder.svg', nb_fan: 890000 },
    album: { id: 803, title: 'Manusia', cover_medium: '/cover-placeholder.svg', cover_big: '/cover-placeholder.svg' },
  },
];

const MOCK_GENRES = [
  { id: 132, name: 'Pop', picture_medium: '/cover-placeholder.svg' },
  { id: 85, name: 'Indie', picture_medium: '/cover-placeholder.svg' },
  { id: 116, name: 'Hip-Hop', picture_medium: '/cover-placeholder.svg' },
  { id: 152, name: 'Rock', picture_medium: '/cover-placeholder.svg' },
  { id: 129, name: 'Jazz', picture_medium: '/cover-placeholder.svg' },
  { id: 106, name: 'Electro', picture_medium: '/cover-placeholder.svg' },
];

export async function mockDeezerRoutes(page: Page) {
  await page.route('**/api/deezer/**', async (route) => {
    const url = new URL(route.request().url());
    const pathname = url.pathname.replace(/^\/api\/deezer\//, '');

    if (pathname.startsWith('playlist/1116188761')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ id: 1116188761, title: 'Top Indonesia', tracks: { data: MOCK_TRACKS } }),
      });
    }

    if (pathname === 'chart/0' || pathname.startsWith('editorial/')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          tracks: { data: MOCK_TRACKS },
          albums: { data: MOCK_TRACKS.map((t) => ({ ...t.album, artist: t.artist })) },
          artists: { data: [MOCK_TRACKS[0].artist, MOCK_TRACKS[2].artist] },
        }),
      });
    }

    if (pathname === 'genre') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: MOCK_GENRES }),
      });
    }

    if (pathname.startsWith('search/all')) {
      const q = (url.searchParams.get('q') || '').toLowerCase();
      const tracks = MOCK_TRACKS.filter(
        (t) => t.title.toLowerCase().includes(q) || t.artist.name.toLowerCase().includes(q),
      );
      const artists = [MOCK_TRACKS[0].artist, MOCK_TRACKS[2].artist, MOCK_TRACKS[3].artist].filter((a) =>
        a.name.toLowerCase().includes(q),
      );
      const albums = MOCK_TRACKS.map((t) => ({ ...t.album, artist: t.artist })).filter(
        (a) => a.title.toLowerCase().includes(q) || a.artist.name.toLowerCase().includes(q),
      );
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          tracks: { data: tracks },
          artists: { data: artists },
          albums: { data: albums },
        }),
      });
    }

    if (pathname.startsWith('search/track')) {
      const q = (url.searchParams.get('q') || '').toLowerCase();
      const filtered = MOCK_TRACKS.filter(
        (t) => t.title.toLowerCase().includes(q) || t.artist.name.toLowerCase().includes(q),
      );
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: filtered }),
      });
    }

    if (pathname.startsWith('search/artist')) {
      const q = (url.searchParams.get('q') || '').toLowerCase();
      const artists = [MOCK_TRACKS[0].artist, MOCK_TRACKS[2].artist, MOCK_TRACKS[3].artist].filter((a) =>
        a.name.toLowerCase().includes(q),
      );
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: artists }),
      });
    }

    if (pathname.startsWith('search/album')) {
      const q = (url.searchParams.get('q') || '').toLowerCase();
      const albums = MOCK_TRACKS.map((t) => ({ ...t.album, artist: t.artist })).filter(
        (a) => a.title.toLowerCase().includes(q) || a.artist.name.toLowerCase().includes(q),
      );
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: albums }),
      });
    }

    if (pathname.startsWith('track/')) {
      const id = Number(pathname.split('/')[1]);
      const found = MOCK_TRACKS.find((t) => t.id === id) ?? MOCK_TRACKS[0];
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(found),
      });
    }

    if (pathname.startsWith('album/')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ...MOCK_TRACKS[0].album,
          release_date: '2019-11-29',
          artist: MOCK_TRACKS[0].artist,
          tracks: { data: MOCK_TRACKS.slice(0, 2) },
        }),
      });
    }

    if (pathname.startsWith('artist/') && pathname.endsWith('/top')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: MOCK_TRACKS.slice(0, 2) }),
      });
    }

    if (pathname.startsWith('artist/') && pathname.endsWith('/albums')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [MOCK_TRACKS[0].album] }),
      });
    }

    if (pathname.startsWith('artist/')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_TRACKS[0].artist),
      });
    }

    return route.fulfill({ status: 404, body: JSON.stringify({ error: 'not mocked' }) });
  });
}
