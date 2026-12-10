import { NextRequest, NextResponse } from 'next/server';
import { validateDeezerPath } from '@/lib/deezer-whitelist';
import { assertNoDeezerError, DeezerApiError } from '@/lib/deezer-normalize';

const ALLOWED_QUERY_KEYS = new Set(['q', 'limit', 'index']);
const UPSTREAM_TIMEOUT_MS = 6000;

class UpstreamHttpError extends Error {
  status: number;
  constructor(status: number) {
    super(`Deezer upstream returned HTTP ${status}`);
    this.status = status;
  }
}

async function fetchUpstreamJson(url: string, revalidate: number): Promise<unknown> {
  const response = await fetch(url, {
    next: { revalidate },
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new UpstreamHttpError(response.status);
  }

  const data = await response.json();
  assertNoDeezerError(data);
  return data;
}

function handleProxyError(err: unknown) {
  const errName =
    typeof err === 'object' && err !== null && 'name' in err
      ? String((err as { name: unknown }).name)
      : '';
  if (errName === 'TimeoutError' || errName === 'AbortError') {
    return NextResponse.json(
      { error: 'Waktu koneksi ke layanan musik habis, coba lagi.' },
      { status: 504 },
    );
  }
  if (err instanceof UpstreamHttpError) {
    return NextResponse.json({ error: err.message }, { status: 502 });
  }
  if (err instanceof DeezerApiError) {
    const status = err.code === 800 ? 404 : 502;
    return NextResponse.json({ error: err.message, code: err.code }, { status });
  }
  return NextResponse.json({ error: 'Gagal menghubungi layanan musik' }, { status: 502 });
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const validation = validateDeezerPath(path);

  if (!validation.ok) {
    return NextResponse.json({ error: validation.reason }, { status: validation.status });
  }

  if (validation.upstreamPath === 'search/all') {
    const q = request.nextUrl.searchParams.get('q')?.trim() ?? '';
    if (!q) {
      return NextResponse.json(
        { tracks: { data: [] }, artists: { data: [] }, albums: { data: [] } },
        { status: 200 },
      );
    }

    const encoded = encodeURIComponent(q);
    try {
      const results = await Promise.allSettled([
        fetchUpstreamJson(
          `https://api.deezer.com/search/track?q=${encoded}&limit=12`,
          validation.revalidate,
        ),
        fetchUpstreamJson(
          `https://api.deezer.com/search/artist?q=${encoded}&limit=6`,
          validation.revalidate,
        ),
        fetchUpstreamJson(
          `https://api.deezer.com/search/album?q=${encoded}&limit=6`,
          validation.revalidate,
        ),
      ]);

      const firstRejected = results.find((r) => r.status === 'rejected');
      const anyFulfilled = results.some((r) => r.status === 'fulfilled');
      if (!anyFulfilled && firstRejected && firstRejected.status === 'rejected') {
        throw firstRejected.reason;
      }

      return NextResponse.json(
        {
          tracks: results[0].status === 'fulfilled' ? results[0].value : { data: [] },
          artists: results[1].status === 'fulfilled' ? results[1].value : { data: [] },
          albums: results[2].status === 'fulfilled' ? results[2].value : { data: [] },
        },
        {
          status: 200,
          headers: {
            'Cache-Control': `public, s-maxage=${validation.revalidate}, stale-while-revalidate=60`,
          },
        },
      );
    } catch (err) {
      return handleProxyError(err);
    }
  }

  const upstreamUrl = new URL(`https://api.deezer.com/${validation.upstreamPath}`);
  request.nextUrl.searchParams.forEach((value, key) => {
    if (ALLOWED_QUERY_KEYS.has(key) && value.trim().length > 0) {
      upstreamUrl.searchParams.set(key, value);
    }
  });

  try {
    const data = await fetchUpstreamJson(upstreamUrl.toString(), validation.revalidate);

    return NextResponse.json(data, {
      status: 200,
      headers: {
        'Cache-Control': `public, s-maxage=${validation.revalidate}, stale-while-revalidate=60`,
      },
    });
  } catch (err) {
    return handleProxyError(err);
  }
}
