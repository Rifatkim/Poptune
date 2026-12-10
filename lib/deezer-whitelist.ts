export type DeezerPathValidation =
  | { ok: true; upstreamPath: string; revalidate: number }
  | { ok: false; status: 400 | 404; reason: string };

const SAFE_SEGMENT = /^[a-z0-9]+$/i;
const DIGITS_ONLY = /^[0-9]+$/;

export function validateDeezerPath(segments: string[]): DeezerPathValidation {
  if (!Array.isArray(segments) || segments.length === 0 || segments.length > 3) {
    return { ok: false, status: 400, reason: 'Invalid path length' };
  }

  for (const segment of segments) {
    if (!SAFE_SEGMENT.test(segment)) {
      return { ok: false, status: 400, reason: 'Unsafe path segment' };
    }
  }

  const [a, b, c] = segments;

  if (segments.length === 1) {
    if (a === 'search') return { ok: true, upstreamPath: 'search', revalidate: 300 };
    if (a === 'genre') return { ok: true, upstreamPath: 'genre', revalidate: 3600 };
    return { ok: false, status: 404, reason: 'Endpoint not whitelisted' };
  }

  if (segments.length === 2) {
    if (a === 'search' && (b === 'track' || b === 'artist' || b === 'album' || b === 'all')) {
      return { ok: true, upstreamPath: `search/${b}`, revalidate: 300 };
    }
    if (a === 'chart' && b === '0') {
      return { ok: true, upstreamPath: 'chart/0', revalidate: 3600 };
    }
    if (a === 'track' && DIGITS_ONLY.test(b)) {
      return { ok: true, upstreamPath: `track/${b}`, revalidate: 60 };
    }
    if ((a === 'album' || a === 'artist' || a === 'playlist') && DIGITS_ONLY.test(b)) {
      return { ok: true, upstreamPath: `${a}/${b}`, revalidate: 3600 };
    }
    return { ok: false, status: 404, reason: 'Endpoint not whitelisted' };
  }

  if (a === 'artist' && DIGITS_ONLY.test(b) && (c === 'top' || c === 'albums')) {
    return { ok: true, upstreamPath: `artist/${b}/${c}`, revalidate: 3600 };
  }

  if (a === 'editorial' && DIGITS_ONLY.test(b) && c === 'charts') {
    return { ok: true, upstreamPath: `editorial/${b}/charts`, revalidate: 3600 };
  }

  return { ok: false, status: 404, reason: 'Endpoint not whitelisted' };
}
