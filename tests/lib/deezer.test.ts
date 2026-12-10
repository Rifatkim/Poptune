import { describe, it, expect, vi, afterEach } from 'vitest';
import { validateDeezerPath } from '@/lib/deezer-whitelist';
import { assertNoDeezerError, normalizeTrack } from '@/lib/deezer-normalize';
import { GET } from '@/app/api/deezer/[...path]/route';
import { NextRequest } from 'next/server';

describe('Deezer whitelist, normalization, and proxy route', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('allows all spec-whitelisted endpoints with proper cache TTLs', () => {
    expect(validateDeezerPath(['search'])).toEqual({ ok: true, upstreamPath: 'search', revalidate: 300 });
    expect(validateDeezerPath(['search', 'track'])).toEqual({ ok: true, upstreamPath: 'search/track', revalidate: 300 });
    expect(validateDeezerPath(['search', 'all'])).toEqual({ ok: true, upstreamPath: 'search/all', revalidate: 300 });
    expect(validateDeezerPath(['chart', '0'])).toEqual({ ok: true, upstreamPath: 'chart/0', revalidate: 3600 });
    expect(validateDeezerPath(['track', '3818963601'])).toEqual({ ok: true, upstreamPath: 'track/3818963601', revalidate: 60 });
    expect(validateDeezerPath(['album', '12345'])).toEqual({ ok: true, upstreamPath: 'album/12345', revalidate: 3600 });
    expect(validateDeezerPath(['artist', '99', 'top'])).toEqual({ ok: true, upstreamPath: 'artist/99/top', revalidate: 3600 });
    expect(validateDeezerPath(['artist', '99', 'albums'])).toEqual({ ok: true, upstreamPath: 'artist/99/albums', revalidate: 3600 });
    expect(validateDeezerPath(['playlist', '1116188761'])).toEqual({ ok: true, upstreamPath: 'playlist/1116188761', revalidate: 3600 });
    expect(validateDeezerPath(['genre'])).toEqual({ ok: true, upstreamPath: 'genre', revalidate: 3600 });
    expect(validateDeezerPath(['editorial', '0', 'charts'])).toEqual({ ok: true, upstreamPath: 'editorial/0/charts', revalidate: 3600 });
    expect(validateDeezerPath(['editorial', '132', 'charts'])).toEqual({ ok: true, upstreamPath: 'editorial/132/charts', revalidate: 3600 });
  });

  it('rejects path traversal, encoded slashes, non-numeric IDs, and unknown routes (Review Focus #2)', () => {
    for (const bad of [
      ['..', 'user', 'me'],
      ['track', '123%2f..'],
      ['track', 'abc'],
      ['user', '123'],
      ['search', 'radio'],
      [],
    ]) {
      expect(validateDeezerPath(bad).ok).toBe(false);
    }
  });

  it('throws structured error when Deezer returns HTTP 200 with error JSON', () => {
    expect(() =>
      assertNoDeezerError({ error: { type: 'DataException', message: 'no data', code: 800 } }),
    ).toThrow(/no data/i);
  });

  it('proxy returns 404 without upstream fetch on disallowed path and 502 on Deezer error-in-200', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    const badReq = new NextRequest('http://localhost:3000/api/deezer/user/123');
    const badRes = await GET(badReq, { params: Promise.resolve({ path: ['user', '123'] }) });
    expect([400, 404]).toContain(badRes.status);
    expect(fetchSpy).not.toHaveBeenCalled();

    fetchSpy.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { code: 4, message: 'Quota limit exceeded' } }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );

    const errReq = new NextRequest('http://localhost:3000/api/deezer/search?q=hindia');
    const errRes = await GET(errReq, { params: Promise.resolve({ path: ['search'] }) });
    expect(errRes.status).toBe(502);
  });

  it('combines track, artist, and album search in GET /api/deezer/search/all and returns 504 on timeout', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    fetchSpy
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: [{ id: 1, title: 'Secukupnya' }] }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: [{ id: 77, name: 'Hindia' }] }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: [{ id: 55, title: 'Menari Dengan Bayangan' }] }), {
          status: 200,
        }),
      );

    const allReq = new NextRequest('http://localhost:3000/api/deezer/search/all?q=hindia');
    const allRes = await GET(allReq, { params: Promise.resolve({ path: ['search', 'all'] }) });
    expect(allRes.status).toBe(200);
    expect(fetchSpy).toHaveBeenCalledTimes(3);
    const body = await allRes.json();
    expect(body.tracks.data).toHaveLength(1);
    expect(body.artists.data).toHaveLength(1);
    expect(body.albums.data).toHaveLength(1);

    const timeoutErr = new DOMException('The operation timed out.', 'TimeoutError');
    fetchSpy.mockRejectedValueOnce(timeoutErr);
    const slowReq = new NextRequest('http://localhost:3000/api/deezer/chart/0');
    const slowRes = await GET(slowReq, { params: Promise.resolve({ path: ['chart', '0'] }) });
    expect(slowRes.status).toBe(504);
    const slowBody = await slowRes.json();
    expect(slowBody.error).toMatch(/habis/i);
  });

  it('normalizes raw Deezer track payload cleanly', () => {
    const track = normalizeTrack({
      id: 3818963601,
      title: 'Secukupnya',
      duration: 205,
      preview: 'https://cdnt-preview.dzcdn.net/sample.mp3',
      artist: { id: 77, name: 'Hindia', picture_medium: 'https://cdn-images.dzcdn.net/artist.jpg' },
      album: {
        id: 55,
        title: 'Menari Dengan Bayangan',
        cover_medium: 'https://cdn-images.dzcdn.net/cover-m.jpg',
        cover_big: 'https://cdn-images.dzcdn.net/cover-b.jpg',
      },
    });

    expect(track).toEqual({
      id: 3818963601,
      title: 'Secukupnya',
      duration: 205,
      previewUrl: 'https://cdnt-preview.dzcdn.net/sample.mp3',
      artist: { id: 77, name: 'Hindia', picture: 'https://cdn-images.dzcdn.net/artist.jpg' },
      album: {
        id: 55,
        title: 'Menari Dengan Bayangan',
        cover: 'https://cdn-images.dzcdn.net/cover-m.jpg',
        coverBig: 'https://cdn-images.dzcdn.net/cover-b.jpg',
      },
    });
  });
});
