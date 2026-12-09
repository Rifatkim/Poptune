import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import { MobileFrame } from '@/components/layout/MobileFrame';
import { OfflineBanner } from '@/components/layout/OfflineBanner';

describe('Mobile-native shell and design tokens', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('defines all required neo-brutal tokens in styles/tokens.css', () => {
    const css = fs.readFileSync(path.join(process.cwd(), 'styles/tokens.css'), 'utf8');
    for (const token of [
      '--paper: #FFF4E2',
      '--ink: #121212',
      '--ink-muted: #4A4A4A',
      '--card: #FFFFFF',
      '--now: #FFD23F',
      '--love: #FF5C8A',
      '--action: #3D5AFE',
      '--ok: #2BB673',
      '--danger: #FF4D3D',
      '--shadow-lg: 8px 8px 0 var(--ink)',
      '-webkit-tap-highlight-color: transparent',
      '--action: #7C93FF',
      '::-webkit-search-cancel-button',
      '@layer base',
    ]) {
      expect(css).toContain(token);
    }
  });

  it('renders centered MobileFrame with 430px column and without desktop QR aside', () => {
    render(
      <MobileFrame>
        <main>Konten</main>
      </MobileFrame>,
    );
    expect(screen.getByText('Konten')).toBeInTheDocument();
    expect(screen.getByTestId('mobile-phone-frame').className).toContain('mx-auto');
    expect(screen.queryByTestId('desktop-qr')).not.toBeInTheDocument();
    expect(screen.queryByText('Paling nyaman dibuka di HP')).not.toBeInTheDocument();
  });

  it('shows OfflineBanner when offline and hides when back online', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    render(<OfflineBanner />);
    expect(screen.getByRole('status')).toHaveTextContent('Kamu sedang offline');

    act(() => {
      vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
      window.dispatchEvent(new Event('online'));
    });

    expect(screen.queryByText('Kamu sedang offline')).not.toBeInTheDocument();
  });
});
