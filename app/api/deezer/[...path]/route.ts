import { NextRequest, NextResponse } from 'next/server';
import { validateDeezerPath } from '@/lib/deezer-whitelist';
import { assertNoDeezerError, DeezerApiError } from '@/lib/deezer-normalize';

const ALLOWED_QUERY_KEYS = new Set(['q', 'limit', 'index']);

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const validation = validateDeezerPath(path);

  if (!validation.ok) {
    return NextResponse.json({ error: validation.reason }, { status: validation.status });
  }

  const upstreamUrl = new URL(`https://api.deezer.com/${validation.upstreamPath}`);
  request.nextUrl.searchParams.forEach((value, key) => {
    if (ALLOWED_QUERY_KEYS.has(key) && value.trim().length > 0) {
      upstreamUrl.searchParams.set(key, value);
    }
  });

  try {
    const response = await fetch(upstreamUrl.toString(), {
      next: { revalidate: validation.revalidate },
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Deezer upstream returned HTTP ${response.status}` },
        { status: 502 },
      );
    }

    const data = await response.json();
    assertNoDeezerError(data);

    return NextResponse.json(data, {
      status: 200,
      headers: {
        'Cache-Control': `public, s-maxage=${validation.revalidate}, stale-while-revalidate=60`,
      },
    });
  } catch (err) {
    if (err instanceof DeezerApiError) {
      const status = err.code === 800 ? 404 : 502;
      return NextResponse.json({ error: err.message, code: err.code }, { status });
    }
    return NextResponse.json({ error: 'Gagal menghubungi layanan musik' }, { status: 502 });
  }
}
