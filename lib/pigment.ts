import { FastAverageColor } from 'fast-average-color';

export const CURATED_PIGMENTS = [
  '#FFD23F',
  '#FF9F68',
  '#FF7AA2',
  '#7CE0C3',
  '#8CC8FF',
  '#C8A2FF',
  '#B8E986',
] as const;

const pigmentCache = new Map<string, string>();

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return [255, 210, 63];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

export function pigmentToTint(hex: string, amount = 0.72, targetHex = '#FFF4E2'): string {
  const [r1, g1, b1] = parseHex(hex);
  const [r2, g2, b2] = parseHex(targetHex);
  const r = r1 + (r2 - r1) * amount;
  const g = g1 + (g2 - g1) * amount;
  const b = b1 + (b2 - b1) * amount;
  return toHex(r, g, b);
}

export function clampPigmentForContrast(hex: string, inkHex = '#121212', minRatio = 4.5): string {
  if (getContrastRatio(hex, inkHex) >= minRatio) {
    return hex.toUpperCase();
  }
  for (let step = 1; step <= 20; step++) {
    const candidate = pigmentToTint(hex, step / 20, '#FFF4E2');
    if (getContrastRatio(candidate, inkHex) >= minRatio) {
      return candidate;
    }
  }
  return '#FFD23F';
}

export function getFallbackPigment(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return CURATED_PIGMENTS[hash % CURATED_PIGMENTS.length];
}

export function clearPigmentCache(): void {
  pigmentCache.clear();
}

export async function extractPigment(imageUrl: string): Promise<string> {
  if (!imageUrl) return CURATED_PIGMENTS[0];
  const cached = pigmentCache.get(imageUrl);
  if (cached) return cached;

  if (typeof window === 'undefined') {
    return getFallbackPigment(imageUrl);
  }

  try {
    const fac = new FastAverageColor();
    const src = imageUrl.startsWith('http')
      ? `/_next/image?url=${encodeURIComponent(imageUrl)}&w=64&q=50`
      : imageUrl;
    const result = await fac.getColorAsync(src, { algorithm: 'dominant' });
    const safeHex = clampPigmentForContrast(result.hex, '#121212', 4.5);
    pigmentCache.set(imageUrl, safeHex);
    return safeHex;
  } catch {
    const fallback = getFallbackPigment(imageUrl);
    pigmentCache.set(imageUrl, fallback);
    return fallback;
  }
}
