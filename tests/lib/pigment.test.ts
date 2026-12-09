import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  clampPigmentForContrast,
  extractPigment,
  getContrastRatio,
  getFallbackPigment,
  clearPigmentCache,
} from '@/lib/pigment';

const mockGetColorAsync = vi.fn();

vi.mock('fast-average-color', () => ({
  FastAverageColor: class {
    getColorAsync = mockGetColorAsync;
  },
}));

describe('Pigment color extraction and WCAG contrast clamping (Review Focus #5)', () => {
  afterEach(() => {
    mockGetColorAsync.mockReset();
    clearPigmentCache();
  });

  it('clamps dark and overly saturated colors to maintain >= 4.5:1 contrast with ink (#121212)', () => {
    const fromBlack = clampPigmentForContrast('#050505', '#121212');
    expect(getContrastRatio(fromBlack, '#121212')).toBeGreaterThanOrEqual(4.5);

    const fromDarkBlue = clampPigmentForContrast('#1111AA', '#121212');
    expect(getContrastRatio(fromDarkBlue, '#121212')).toBeGreaterThanOrEqual(4.5);
  });

  it('loads remote Deezer cover via same-origin /_next/image to prevent canvas CORS tainting', async () => {
    mockGetColorAsync.mockResolvedValueOnce({ hex: '#1B1B3A' });
    const url = 'https://cdn-images.dzcdn.net/images/cover/abc/500x500.jpg';
    const pigment = await extractPigment(url);

    expect(mockGetColorAsync).toHaveBeenCalledTimes(1);
    const requestedSrc = mockGetColorAsync.mock.calls[0][0] as string;
    expect(requestedSrc.startsWith('/_next/image?url=')).toBe(true);
    expect(getContrastRatio(pigment, '#121212')).toBeGreaterThanOrEqual(4.5);
  });

  it('returns deterministic contrast-safe fallback pigment when extraction fails', async () => {
    mockGetColorAsync.mockRejectedValueOnce(new Error('tainted canvas'));
    const url = 'https://cdn-images.dzcdn.net/images/cover/fail/500x500.jpg';
    const pigment = await extractPigment(url);

    expect(pigment).toBe(getFallbackPigment(url));
    expect(pigment).toMatch(/^#[0-9A-F]{6}$/i);
    expect(getContrastRatio(pigment, '#121212')).toBeGreaterThanOrEqual(4.5);
  });
});
