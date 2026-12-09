import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SearchClient } from '@/components/search/SearchClient';
import * as deezer from '@/lib/deezer';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe('Search screen with 300ms debounce, history, and genre grid', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows recent search chips and colorful genre grid when query is empty', async () => {
    window.localStorage.setItem('poptune_search_history', JSON.stringify(['Hindia', 'Tulus']));
    vi.spyOn(deezer, 'getGenres').mockResolvedValue([
      { id: 132, name: 'Pop', picture: '/cover-placeholder.svg' },
      { id: 152, name: 'Rock', picture: '/cover-placeholder.svg' },
    ]);

    renderWithQuery(<SearchClient />);

    expect(screen.getByText('Hindia')).toBeInTheDocument();
    expect(screen.getByText('Tulus')).toBeInTheDocument();
    const removeHistoryBtn = screen.getByRole('button', { name: 'Hapus riwayat Hindia' });
    expect(removeHistoryBtn.className).toContain('h-[44px]');
    expect(removeHistoryBtn.className).toContain('w-[44px]');
    expect(await screen.findByText('Pop')).toBeInTheDocument();
    expect(screen.getByText('Rock')).toBeInTheDocument();
  });

  it('debounces query by 300ms, groups Lagu/Artis/Album, and renders EmptyState when no matches', async () => {
    vi.useFakeTimers();
    vi.spyOn(deezer, 'getGenres').mockResolvedValue([]);
    const searchSpy = vi.spyOn(deezer, 'searchAll').mockResolvedValueOnce({
      tracks: [
        {
          id: 999,
          title: 'Evakuasi',
          duration: 199,
          previewUrl: 'https://cdnt-preview.dzcdn.net/999.mp3',
          artist: { id: 7, name: 'Hindia', picture: '/cover-placeholder.svg' },
          album: { id: 70, title: 'Menari Dengan Bayangan', cover: '/cover-placeholder.svg', coverBig: '/cover-placeholder.svg' },
        },
      ],
      artists: [{ id: 7, name: 'Hindia', picture: '/cover-placeholder.svg' }],
      albums: [{ id: 70, title: 'Menari Dengan Bayangan', cover: '/cover-placeholder.svg', coverBig: '/cover-placeholder.svg', artist: { id: 7, name: 'Hindia' } }],
    });

    renderWithQuery(<SearchClient />);

    const input = screen.getByPlaceholderText(/Cari lagu, artis, atau album/i);
    fireEvent.change(input, { target: { value: 'hindia' } });

    // Before 300ms, searchAll must NOT have fired
    expect(searchSpy).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(320);
    });
    await act(async () => {
      await Promise.resolve();
      await vi.advanceTimersByTimeAsync(10);
    });

    expect(searchSpy).toHaveBeenCalledWith('hindia');
    expect(screen.getByText('Evakuasi')).toBeInTheDocument();
    expect(screen.getByText('Lagu')).toBeInTheDocument();
    expect(screen.getByText('Artis')).toBeInTheDocument();
    expect(screen.getByText('Album')).toBeInTheDocument();

    // Now test zero-result empty state
    searchSpy.mockResolvedValueOnce({ tracks: [], artists: [], albums: [] });
    fireEvent.change(input, { target: { value: 'zzzzunknown' } });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(320);
    });
    await act(async () => {
      await Promise.resolve();
      await vi.advanceTimersByTimeAsync(10);
    });

    expect(screen.getByText('Hasil tidak ditemukan')).toBeInTheDocument();
  });

  it('only saves search history on keyboard submit or clicking a result, never while merely typing', async () => {
    vi.useFakeTimers();
    vi.spyOn(deezer, 'getGenres').mockResolvedValue([]);
    vi.spyOn(deezer, 'searchAll').mockResolvedValue({
      tracks: [
        {
          id: 4801,
          title: 'Jiwaku Days',
          duration: 294,
          previewUrl: 'https://cdnt-preview.dzcdn.net/4801.mp3',
          artist: { id: 48, name: 'JKT48', picture: '/cover-placeholder.svg' },
          album: { id: 480, title: 'Album 48', cover: '/cover-placeholder.svg', coverBig: '/cover-placeholder.svg' },
        },
      ],
      artists: [{ id: 48, name: 'JKT48', picture: '/cover-placeholder.svg' }],
      albums: [],
    });

    renderWithQuery(<SearchClient />);

    const input = screen.getByPlaceholderText(/Cari lagu, artis, atau album/i);
    fireEvent.change(input, { target: { value: 'jkt' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(350);
      await Promise.resolve();
    });

    fireEvent.change(input, { target: { value: 'jkt48' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(350);
    });
    await act(async () => {
      await Promise.resolve();
      await vi.advanceTimersByTimeAsync(10);
    });

    // Merely typing must NOT save partial or unsubmitted terms to history
    expect(window.localStorage.getItem('poptune_search_history')).toBeNull();

    // Clicking a search result commits the query to history
    fireEvent.click(screen.getByRole('button', { name: /Putar Jiwaku Days/i }));
    expect(JSON.parse(window.localStorage.getItem('poptune_search_history') || '[]')).toEqual(['jkt48']);

    // Submitting another query via keyboard Search/Enter also commits it to history
    fireEvent.change(input, { target: { value: 'tulus' } });
    const form = input.closest('form');
    expect(form).not.toBeNull();
    fireEvent.submit(form!);
    expect(JSON.parse(window.localStorage.getItem('poptune_search_history') || '[]')).toEqual([
      'tulus',
      'jkt48',
    ]);
  });
});
