'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Play, User } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { AlbumCard } from '@/components/music/AlbumCard';
import { TrackRow } from '@/components/music/TrackRow';
import { getGenres, getGlobalChart, getIndonesiaChart } from '@/lib/deezer';
import { getTimeGreeting } from '@/lib/greeting';
import { CURATED_PIGMENTS } from '@/lib/pigment';
import { useAuthStore } from '@/stores/auth';
import { useLibraryStore } from '@/stores/library';
import { usePlayerStore } from '@/stores/player';
import { toTrack, type ChartData, type Genre } from '@/types/music';

type HomeFilter = 'semua' | 'musik' | 'indonesia';

export interface HomeClientProps {
  initialIndonesia?: ChartData;
  initialGlobal?: ChartData;
  initialGenres?: Genre[];
}

export function HomeClient({
  initialIndonesia,
  initialGlobal,
  initialGenres,
}: HomeClientProps = {}) {
  const [filter, setFilter] = useState<HomeFilter>('semua');
  const user = useAuthStore((s) => s.user);
  const recentPlays = useLibraryStore((s) => s.recentPlays);
  const playTrack = usePlayerStore((s) => s.playTrack);

  const indonesiaQuery = useQuery({
    queryKey: ['chart', 'indonesia'],
    queryFn: getIndonesiaChart,
    initialData: initialIndonesia,
  });

  const globalQuery = useQuery({
    queryKey: ['chart', 'global'],
    queryFn: getGlobalChart,
    initialData: initialGlobal,
  });

  const genresQuery = useQuery({
    queryKey: ['genres'],
    queryFn: getGenres,
    initialData: initialGenres,
  });

  const greeting = getTimeGreeting(new Date().getHours());
  const firstName = user?.displayName?.split(' ')[0] ?? 'Sobat';
  const showIndonesia = filter === 'semua' || filter === 'indonesia';
  const showGlobal = filter === 'semua' || filter === 'musik';

  const heroTracks =
    filter === 'indonesia'
      ? indonesiaQuery.data?.tracks ?? []
      : globalQuery.data?.tracks ?? indonesiaQuery.data?.tracks ?? [];

  const isLoadingAll =
    (showIndonesia && indonesiaQuery.isLoading) && (showGlobal && globalQuery.isLoading);
  const bothErrored =
    (showIndonesia && indonesiaQuery.isError) && (!showGlobal || globalQuery.isError);

  return (
    <main className="flex flex-col gap-7 px-[20px] pt-[calc(20px+env(safe-area-inset-top,0px))] pb-8">
      {/* Header greeting + avatar */}
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-[family-name:var(--font-mono)] text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            POPTUNE
          </p>
          <h1 className="mt-0.5 font-[family-name:var(--font-display)] text-[30px] font-extrabold leading-[1.08] tracking-[-0.02em]">
            {greeting}, {firstName}
          </h1>
        </div>
        <Link
          href="/profile"
          aria-label="Buka profil"
          className="nb-press flex h-[44px] w-[44px] shrink-0 items-center justify-center overflow-hidden rounded-full border-[2.5px] border-[var(--ink)] bg-[var(--now)] text-[#121212] shadow-[var(--shadow-sm)]"
        >
          {user?.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatarUrl}
              alt={`Foto profil ${user.displayName}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <User size={20} weight="bold" aria-hidden="true" />
          )}
        </Link>
      </header>

      {/* Filter chips */}
      <div className="flex shrink-0 items-center gap-2 overflow-x-auto no-scrollbar py-1">
        <Chip active={filter === 'semua'} onClick={() => setFilter('semua')}>
          Semua
        </Chip>
        <Chip active={filter === 'musik'} onClick={() => setFilter('musik')}>
          Musik
        </Chip>
        <Chip active={filter === 'indonesia'} onClick={() => setFilter('indonesia')}>
          Indonesia
        </Chip>
      </div>

      {/* Primary focal CTA on Home (sole --shadow-lg) — reserve exact height while loading to prevent CLS */}
      {heroTracks.length > 0 ? (
        <section className="flex min-h-[96px] items-center justify-between gap-3 rounded-[14px] border-[2.5px] border-[var(--ink)] bg-[var(--card)] p-4 shadow-[var(--shadow-sm)]">
          <div className="min-w-0">
            <p className="font-[family-name:var(--font-mono)] text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              {filter === 'indonesia' ? 'CHART LOKAL' : 'PILIHAN HARI INI'}
            </p>
            <p className="mt-0.5 truncate font-[family-name:var(--font-display)] text-[19px] font-extrabold">
              {heroTracks[0].title}
            </p>
            <p className="truncate text-[13px] font-medium text-[var(--ink-muted)]">
              {heroTracks[0].artist.name}
            </p>
          </div>
          <Button
            variant="primary"
            shadow="lg"
            onClick={() =>
              playTrack(
                heroTracks[0],
                heroTracks,
                filter === 'indonesia' ? 'Top Indonesia' : 'Top Global',
              )
            }
            aria-label="Putar chart utama"
            className="shrink-0"
          >
            <Play size={18} weight="fill" aria-hidden="true" />
            <span>Putar</span>
          </Button>
        </section>
      ) : (indonesiaQuery.isLoading || globalQuery.isLoading) ? (
        <Skeleton className="h-[96px] w-full shrink-0" />
      ) : null}

      {/* Terakhir diputar horizontal carousel */}
      {recentPlays.length > 0 && (
        <section aria-labelledby="recent-heading" className="flex flex-col gap-3">
          <h2
            id="recent-heading"
            className="font-[family-name:var(--font-display)] text-[20px] font-bold tracking-[-0.01em]"
          >
            Terakhir diputar
          </h2>
          <div className="no-scrollbar -mx-[20px] flex shrink-0 snap-x snap-proximity scroll-px-[20px] gap-3 overflow-x-auto px-[20px] pb-2">
            {recentPlays.slice(0, 8).map((snap) => {
              const queue = recentPlays.map(toTrack);
              return (
                <button
                  key={snap.id}
                  type="button"
                  onClick={() => playTrack(toTrack(snap), queue, 'Terakhir diputar')}
                  className="nb-press flex w-[132px] shrink-0 snap-start flex-col rounded-[12px] border-[2.5px] border-[var(--ink)] bg-[var(--card)] p-2 text-left shadow-[var(--shadow-sm)] cursor-pointer"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-[8px] border-[2px] border-[var(--ink)]">
                    <Image
                      src={snap.cover}
                      alt={`Cover ${snap.albumTitle}`}
                      fill
                      sizes="116px"
                      className="object-cover"
                    />
                  </div>
                  <p className="mt-2 truncate text-[13px] font-bold">{snap.title}</p>
                  <p className="truncate text-[12px] text-[var(--ink-muted)]">{snap.artistName}</p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Error state if primary queries failed */}
      {bothErrored && (
        <ErrorCard
          onRetry={() => {
            void indonesiaQuery.refetch();
            void globalQuery.refetch();
          }}
        />
      )}

      {/* Top Indonesia 2-column tilted gallery grid */}
      {showIndonesia && !bothErrored && (
        <section aria-labelledby="top-id-heading" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h2
              id="top-id-heading"
              className="font-[family-name:var(--font-display)] text-[20px] font-bold tracking-[-0.01em]"
            >
              Top Indonesia
            </h2>
            <Link
              href="/search"
              className="min-h-[44px] inline-flex items-center text-[13px] font-bold text-[var(--action)]"
            >
              Jelajahi ›
            </Link>
          </div>

          {indonesiaQuery.isLoading || isLoadingAll ? (
            <div className="grid grid-cols-2 gap-[12px]">
              <Skeleton className="aspect-[4/5] w-full" />
              <Skeleton className="aspect-[4/5] w-full" />
              <Skeleton className="aspect-[4/5] w-full" />
              <Skeleton className="aspect-[4/5] w-full" />
            </div>
          ) : indonesiaQuery.isError ? (
            <ErrorCard onRetry={() => void indonesiaQuery.refetch()} />
          ) : (
            <>
              {indonesiaQuery.data && indonesiaQuery.data.albums.length > 0 && (
                <div className="grid grid-cols-2 gap-[12px] py-1">
                  {indonesiaQuery.data.albums.slice(0, 4).map((album, idx) => (
                    <AlbumCard
                      key={album.id}
                      title={album.title}
                      subtitle={album.artist?.name ?? 'Indonesia'}
                      imageUrl={album.coverBig || album.cover}
                      href={`/album/${album.id}`}
                      tiltIndex={idx}
                      priority={idx < 2}
                    />
                  ))}
                </div>
              )}

              {filter === 'indonesia' && indonesiaQuery.data && (
                <div className="mt-2 flex flex-col gap-1.5">
                  {indonesiaQuery.data.tracks.slice(0, 10).map((track) => (
                    <TrackRow
                      key={track.id}
                      track={track}
                      queue={indonesiaQuery.data.tracks}
                      sourceLabel="Top Indonesia"
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* Top Global tracks */}
      {showGlobal && !bothErrored && (
        <section aria-labelledby="top-global-heading" className="flex flex-col gap-3">
          <h2
            id="top-global-heading"
            className="font-[family-name:var(--font-display)] text-[20px] font-bold tracking-[-0.01em]"
          >
            Top Global
          </h2>

          {globalQuery.isLoading ? (
            <div className="flex flex-col gap-2">
              <Skeleton className="h-[64px] w-full" />
              <Skeleton className="h-[64px] w-full" />
              <Skeleton className="h-[64px] w-full" />
            </div>
          ) : globalQuery.isError ? (
            <ErrorCard onRetry={() => void globalQuery.refetch()} />
          ) : (
            <div className="flex flex-col gap-1">
              {(globalQuery.data?.tracks ?? []).slice(0, 8).map((track) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  queue={globalQuery.data?.tracks}
                  sourceLabel="Top Global"
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Genres */}
      {genresQuery.data && genresQuery.data.length > 0 && (
        <section aria-labelledby="genres-heading" className="flex flex-col gap-3">
          <h2
            id="genres-heading"
            className="font-[family-name:var(--font-display)] text-[20px] font-bold tracking-[-0.01em]"
          >
            Jelajahi genre
          </h2>
          <div className="no-scrollbar -mx-[20px] flex shrink-0 gap-2.5 overflow-x-auto px-[20px] pb-1">
            {genresQuery.data.slice(0, 10).map((genre, idx) => (
              <Link
                key={genre.id}
                href={`/search?genre=${genre.id}&name=${encodeURIComponent(genre.name)}`}
                style={{ backgroundColor: CURATED_PIGMENTS[idx % CURATED_PIGMENTS.length] }}
                className="nb-press inline-flex min-h-[44px] shrink-0 items-center rounded-full border-[2px] border-[var(--ink)] px-4 text-[14px] font-extrabold text-[#121212] shadow-[var(--shadow-sm)]"
              >
                {genre.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
