import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { getTimeGreeting } from '@/lib/greeting';
import { HomeClient } from '@/components/home/HomeClient';
import * as deezer from '@/lib/deezer';
import type { ChartData, Genre } from '@/types/music';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => '/',
}));

const mockIndonesia: ChartData = {
  tracks: [
    {
      id: 11,
      title: 'Sial',
      duration: 210,
      previewUrl: 'https://cdnt-preview.dzcdn.net/11.mp3',
      artist: { id: 1, name: 'Mahalini', picture: '/cover-placeholder.svg' },
      album: { id: 101, title: 'Fabula', cover: '/cover-placeholder.svg', coverBig: '/cover-placeholder.svg' },
    },
  ],
  albums: [
    {
      id: 101,
      title: 'Fabula',
      cover: '/cover-placeholder.svg',
      coverBig: '/cover-placeholder.svg',
      artist: { id: 1, name: 'Mahalini' },
    },
  ],
  artists: [],
};

const mockGlobal: ChartData = {
  tracks: [
    {
      id: 22,
      title: 'Birds of a Feather',
      duration: 200,
      previewUrl: 'https://cdnt-preview.dzcdn.net/22.mp3',
      artist: { id: 2, name: 'Billie Eilish', picture: '/cover-placeholder.svg' },
      album: { id: 202, title: 'HIT ME HARD AND SOFT', cover: '/cover-placeholder.svg', coverBig: '/cover-placeholder.svg' },
    },
  ],
  albums: [],
  artists: [],
};

const mockGenres: Genre[] = [{ id: 132, name: 'Pop', picture: '/cover-placeholder.svg' }];

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe('Home screen and time greeting', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps hours 0..23 to proper Indonesian time greetings', () => {
    expect(getTimeGreeting(5)).toBe('Selamat pagi');
    expect(getTimeGreeting(11)).toBe('Selamat siang');
    expect(getTimeGreeting(15)).toBe('Selamat sore');
    expect(getTimeGreeting(21)).toBe('Selamat malam');
    expect(getTimeGreeting(2)).toBe('Selamat malam');
  });

  it('loads Top Indonesia, Top Global, genres, and filters by Indonesia chip', async () => {
    vi.spyOn(deezer, 'getIndonesiaChart').mockResolvedValue(mockIndonesia);
    vi.spyOn(deezer, 'getGlobalChart').mockResolvedValue(mockGlobal);
    vi.spyOn(deezer, 'getGenres').mockResolvedValue(mockGenres);

    renderWithQuery(<HomeClient />);

    await waitFor(() => {
      expect(screen.getByText('Fabula')).toBeInTheDocument();
      expect(screen.getAllByText('Birds of a Feather').length).toBeGreaterThan(0);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Indonesia' }));
    expect(screen.getByText('Fabula')).toBeInTheDocument();
    expect(screen.queryByText('Birds of a Feather')).not.toBeInTheDocument();
  });

  it('shows ErrorCard with retry action when chart fetching fails', async () => {
    const idSpy = vi.spyOn(deezer, 'getIndonesiaChart').mockRejectedValueOnce(new Error('offline'));
    vi.spyOn(deezer, 'getGlobalChart').mockRejectedValueOnce(new Error('offline'));
    vi.spyOn(deezer, 'getGenres').mockResolvedValue([]);

    renderWithQuery(<HomeClient />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Coba lagi/i })).toBeInTheDocument();
    });

    idSpy.mockResolvedValueOnce(mockIndonesia);
    fireEvent.click(screen.getByRole('button', { name: /Coba lagi/i }));
    await waitFor(() => {
      expect(screen.getByText('Fabula')).toBeInTheDocument();
    });
  });
});
