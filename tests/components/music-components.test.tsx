import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TrackRow } from '@/components/music/TrackRow';
import { BottomNav } from '@/components/music/BottomNav';
import { TrackActionSheet } from '@/components/music/TrackActionSheet';
import { usePlayerStore } from '@/stores/player';
import { useLibraryStore } from '@/stores/library';
import { useUISheetsStore } from '@/stores/ui-sheets';
import type { Track } from '@/types/music';

vi.mock('next/navigation', () => ({
  usePathname: () => '/search',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
}));

const sampleTrack: Track = {
  id: 501,
  title: 'Untuk Apa',
  duration: 215,
  previewUrl: 'https://cdnt-preview.dzcdn.net/501.mp3',
  artist: { id: 12, name: 'Maudy Ayunda', picture: '/cover-placeholder.svg' },
  album: { id: 33, title: 'Moments', cover: '/cover-placeholder.svg', coverBig: '/cover-placeholder.svg' },
};

describe('TrackRow, BottomNav, and TrackActionSheet', () => {
  beforeEach(() => {
    usePlayerStore.getState().reset();
    useLibraryStore.getState().reset();
    useUISheetsStore.getState().closeTrackActions();
    useUISheetsStore.getState().closeAddToPlaylist();
  });

  it('renders TrackRow with non-color equalizer cue when active and triggers TrackActionSheet on options tap', () => {
    usePlayerStore.getState().playTrack(sampleTrack, [sampleTrack], 'Home');
    usePlayerStore.getState().setStatus('playing');

    render(
      <>
        <TrackRow track={sampleTrack} queue={[sampleTrack]} sourceLabel="Home" />
        <TrackActionSheet />
      </>,
    );

    const row = screen.getByTestId('track-row-501');
    expect(row.className).toContain('bg-[var(--now)]');
    expect(screen.getByTestId('equalizer')).toBeInTheDocument();
    expect(screen.getByText('3:35')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Opsi lagu Untuk Apa/i }));
    expect(screen.getByText('Tambah ke playlist')).toBeInTheDocument();
    expect(screen.getByText('Lihat artis')).toBeInTheDocument();
    expect(screen.getByText('Lihat album')).toBeInTheDocument();
    expect(screen.getByText('Bagikan')).toBeInTheDocument();
  });

  it('renders BottomNav with 4 visibly labeled tabs and aria-current on active route', () => {
    render(<BottomNav />);

    for (const label of ['Home', 'Cari', 'Library', 'Profil']) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument();
    }

    const active = screen.getByRole('link', { name: 'Cari' });
    expect(active).toHaveAttribute('aria-current', 'page');
  });
});
