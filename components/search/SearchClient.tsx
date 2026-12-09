'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ClockCounterClockwise, MagnifyingGlass, X } from '@phosphor-icons/react';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { AlbumCard } from '@/components/music/AlbumCard';
import { TrackRow } from '@/components/music/TrackRow';
import { useDebounce } from '@/hooks/useDebounce';
import { getGenreChart, getGenres, searchAll } from '@/lib/deezer';
import { CURATED_PIGMENTS } from '@/lib/pigment';

const HISTORY_KEY = 'poptune_search_history';

function readHistory(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === 'string').slice(0, 8) : [];
  } catch {
    return [];
  }
}

function saveHistory(items: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 8)));
  } catch {
    // Ignore storage errors
  }
}

export function SearchClient() {
  const searchParams = useSearchParams();
  const initialGenreId = Number(searchParams.get('genre') || 0);
  const initialGenreName = searchParams.get('name') || '';

  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<{ id: number; name: string } | null>(
    initialGenreId > 0 ? { id: initialGenreId, name: initialGenreName || 'Genre' } : null,
  );

  const debouncedQuery = useDebounce(query.trim(), 300);

  useEffect(() => {
    setHistory(readHistory());
  }, []);

  useEffect(() => {
    if (debouncedQuery.length > 0) {
      setSelectedGenre(null);
    }
  }, [debouncedQuery]);

  const commitHistory = useCallback((rawTerm: string) => {
    const clean = rawTerm.trim();
    if (!clean) return;
    setHistory((prev) => {
      const next = [clean, ...prev.filter((h) => h.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
      saveHistory(next);
      return next;
    });
  }, []);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    commitHistory(query);
    inputRef.current?.blur();
  };

  const genresQuery = useQuery({
    queryKey: ['genres'],
    queryFn: getGenres,
  });

  const searchQuery = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: () => searchAll(debouncedQuery),
    enabled: debouncedQuery.length > 0,
  });

  const genreChartQuery = useQuery({
    queryKey: ['genre-chart', selectedGenre?.id],
    queryFn: () => getGenreChart(selectedGenre!.id),
    enabled: Boolean(selectedGenre) && debouncedQuery.length === 0,
  });

  const removeHistoryItem = (term: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item !== term);
      saveHistory(next);
      return next;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    saveHistory([]);
  };

  const hasResults =
    (searchQuery.data?.tracks.length ?? 0) +
      (searchQuery.data?.artists.length ?? 0) +
      (searchQuery.data?.albums.length ?? 0) >
    0;

  return (
    <main className="flex flex-col pb-8">
      {/* Sticky header & search input */}
      <header className="sticky top-0 z-20 border-b-[2px] border-[var(--ink)]/15 bg-[var(--paper)] px-[20px] pt-[calc(18px+env(safe-area-inset-top,0px))] pb-3.5">
        <h1 className="mb-3 font-[family-name:var(--font-display)] text-[30px] font-extrabold leading-none tracking-[-0.02em]">
          Cari
        </h1>
        <form role="search" onSubmit={handleSearchSubmit}>
          <Input
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            aria-label="Cari lagu, artis, atau album"
            placeholder="Cari lagu, artis, atau album..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onClear={() => setQuery('')}
            leftIcon={<MagnifyingGlass size={20} weight="bold" />}
          />
        </form>
      </header>

      <div className="flex flex-col gap-6 px-[20px] pt-5">
        {/* Active query results */}
        {debouncedQuery.length > 0 ? (
          searchQuery.isLoading ? (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-[64px] w-full" />
              <Skeleton className="h-[64px] w-full" />
              <Skeleton className="h-[64px] w-full" />
              <Skeleton className="h-[64px] w-full" />
            </div>
          ) : searchQuery.isError ? (
            <ErrorCard onRetry={() => void searchQuery.refetch()} />
          ) : !hasResults ? (
            <EmptyState
              title="Hasil tidak ditemukan"
              description={`Tidak ada lagu, artis, atau album yang cocok dengan "${debouncedQuery}".`}
              actionLabel="Hapus pencarian"
              onAction={() => setQuery('')}
            />
          ) : (
            <>
              {searchQuery.data && searchQuery.data.tracks.length > 0 && (
                <section aria-labelledby="search-tracks-heading" className="flex flex-col gap-2">
                  <h2
                    id="search-tracks-heading"
                    className="font-[family-name:var(--font-display)] text-[20px] font-bold"
                  >
                    Lagu
                  </h2>
                  <div
                    className="flex flex-col gap-1"
                    onClickCapture={() => commitHistory(query || debouncedQuery)}
                  >
                    {searchQuery.data.tracks.map((track) => (
                      <TrackRow
                        key={track.id}
                        track={track}
                        queue={searchQuery.data.tracks}
                        sourceLabel="Pencarian"
                        showLikeButton
                      />
                    ))}
                  </div>
                </section>
              )}

              {searchQuery.data && searchQuery.data.artists.length > 0 && (
                <section aria-labelledby="search-artists-heading" className="flex flex-col gap-2.5">
                  <h2
                    id="search-artists-heading"
                    className="font-[family-name:var(--font-display)] text-[20px] font-bold"
                  >
                    Artis
                  </h2>
                  <div className="no-scrollbar -mx-[20px] flex shrink-0 gap-3 overflow-x-auto px-[20px] pb-1">
                    {searchQuery.data.artists.map((artist) => (
                      <Link
                        key={artist.id}
                        href={`/artist/${artist.id}`}
                        onClick={() => commitHistory(query || debouncedQuery)}
                        className="nb-press flex w-[108px] shrink-0 flex-col items-center gap-2 rounded-[12px] border-[2px] border-[var(--ink)] bg-[var(--card)] p-2.5 text-center shadow-[var(--shadow-sm)]"
                      >
                        <div className="relative h-[68px] w-[68px] overflow-hidden rounded-full border-[2px] border-[var(--ink)]">
                          <Image
                            src={artist.picture}
                            alt={`Foto artis ${artist.name}`}
                            fill
                            sizes="68px"
                            className="object-cover"
                          />
                        </div>
                        <p className="w-full truncate text-[13px] font-bold">{artist.name}</p>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {searchQuery.data && searchQuery.data.albums.length > 0 && (
                <section aria-labelledby="search-albums-heading" className="flex flex-col gap-2.5">
                  <h2
                    id="search-albums-heading"
                    className="font-[family-name:var(--font-display)] text-[20px] font-bold"
                  >
                    Album
                  </h2>
                  <div
                    className="grid grid-cols-2 gap-[12px] py-1"
                    onClickCapture={() => commitHistory(query || debouncedQuery)}
                  >
                    {searchQuery.data.albums.map((album, idx) => (
                      <AlbumCard
                        key={album.id}
                        title={album.title}
                        subtitle={album.artist?.name ?? 'Album'}
                        imageUrl={album.coverBig || album.cover}
                        href={`/album/${album.id}`}
                        tiltIndex={idx}
                      />
                    ))}
                  </div>
                </section>
              )}
            </>
          )
        ) : selectedGenre ? (
          /* Selected genre chart view */
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full border-[2px] border-[var(--ink)] bg-[var(--now)] px-3.5 py-1 text-[13px] font-extrabold text-[#121212]">
                  Genre: {selectedGenre.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGenre(null)}
                className="nb-press inline-flex min-h-[44px] items-center gap-1 rounded-full border-[2px] border-[var(--ink)] bg-[var(--card)] px-3 text-[13px] font-bold cursor-pointer"
              >
                <X size={16} weight="bold" aria-hidden="true" />
                <span>Semua genre</span>
              </button>
            </div>

            {genreChartQuery.isLoading ? (
              <div className="flex flex-col gap-2">
                <Skeleton className="h-[64px] w-full" />
                <Skeleton className="h-[64px] w-full" />
                <Skeleton className="h-[64px] w-full" />
              </div>
            ) : genreChartQuery.isError ? (
              <ErrorCard onRetry={() => void genreChartQuery.refetch()} />
            ) : (
              <div className="flex flex-col gap-1">
                {(genreChartQuery.data?.tracks ?? []).map((track) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    queue={genreChartQuery.data?.tracks}
                    sourceLabel={selectedGenre.name}
                    showLikeButton
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          /* Empty query: Recent searches + colorful Genre grid */
          <>
            {history.length > 0 && (
              <section aria-labelledby="history-heading" className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <h2
                    id="history-heading"
                    className="font-[family-name:var(--font-display)] text-[18px] font-bold"
                  >
                    Riwayat pencarian
                  </h2>
                  <button
                    type="button"
                    onClick={clearHistory}
                    className="min-h-[44px] px-2 text-[13px] font-bold text-[var(--action)] cursor-pointer"
                  >
                    Hapus semua
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {history.map((term) => (
                    <div
                      key={term}
                      className="inline-flex min-h-[44px] items-center rounded-full border-[2px] border-[var(--ink)] bg-[var(--card)] pl-3.5 shadow-[var(--shadow-sm)]"
                    >
                      <button
                        type="button"
                        onClick={() => setQuery(term)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 pr-1 text-[14px] font-bold cursor-pointer"
                      >
                        <ClockCounterClockwise size={16} weight="bold" aria-hidden="true" />
                        <span>{term}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeHistoryItem(term)}
                        aria-label={`Hapus riwayat ${term}`}
                        className="flex h-[44px] w-[44px] items-center justify-center rounded-full cursor-pointer"
                      >
                        <X size={16} weight="bold" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section aria-labelledby="genre-grid-heading" className="flex flex-col gap-3">
              <h2
                id="genre-grid-heading"
                className="font-[family-name:var(--font-display)] text-[20px] font-bold"
              >
                Jelajahi semua genre
              </h2>
              {genresQuery.isLoading ? (
                <div className="grid grid-cols-2 gap-[12px]">
                  <Skeleton className="h-[92px] w-full" />
                  <Skeleton className="h-[92px] w-full" />
                  <Skeleton className="h-[92px] w-full" />
                  <Skeleton className="h-[92px] w-full" />
                </div>
              ) : genresQuery.isError ? (
                <ErrorCard onRetry={() => void genresQuery.refetch()} />
              ) : (
                <div className="grid grid-cols-2 gap-[12px]">
                  {(genresQuery.data ?? []).map((genre, idx) => (
                    <button
                      key={genre.id}
                      type="button"
                      onClick={() => setSelectedGenre({ id: genre.id, name: genre.name })}
                      style={{ backgroundColor: CURATED_PIGMENTS[idx % CURATED_PIGMENTS.length] }}
                      className="nb-press flex min-h-[88px] flex-col justify-between rounded-[12px] border-[2.5px] border-[var(--ink)] p-3.5 text-left text-[#121212] shadow-[var(--shadow-sm)] cursor-pointer"
                    >
                      <span className="font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-wider opacity-75">
                        GENRE
                      </span>
                      <span className="font-[family-name:var(--font-display)] text-[18px] font-extrabold leading-tight">
                        {genre.name}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
