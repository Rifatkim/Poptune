'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Check, Play, UserPlus } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { AlbumCard } from '@/components/music/AlbumCard';
import { TrackRow } from '@/components/music/TrackRow';
import { getArtist, getArtistAlbums, getArtistTopTracks } from '@/lib/deezer';
import { extractPigment, getFallbackPigment } from '@/lib/pigment';
import { useLibraryStore } from '@/stores/library';
import { usePlayerStore } from '@/stores/player';
import { usePreferencesStore } from '@/stores/preferences';
import { cn } from '@/lib/cn';

export default function ArtistDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const artistId = Number(params.id);

  const playTrack = usePlayerStore((s) => s.playTrack);
  const theme = usePreferencesStore((s) => s.theme);
  const isFollowing = useLibraryStore((s) => s.followedArtists.some((a) => a.id === artistId));
  const toggleFollowArtist = useLibraryStore((s) => s.toggleFollowArtist);
  const [pigment, setPigment] = useState(() => getFallbackPigment(String(artistId)));

  const artistQuery = useQuery({
    queryKey: ['artist', artistId],
    queryFn: () => getArtist(artistId),
    enabled: Number.isFinite(artistId) && artistId > 0,
  });

  const topTracksQuery = useQuery({
    queryKey: ['artist', artistId, 'top'],
    queryFn: () => getArtistTopTracks(artistId),
    enabled: Number.isFinite(artistId) && artistId > 0,
  });

  const albumsQuery = useQuery({
    queryKey: ['artist', artistId, 'albums'],
    queryFn: () => getArtistAlbums(artistId),
    enabled: Number.isFinite(artistId) && artistId > 0,
  });

  useEffect(() => {
    const pic = artistQuery.data?.picture;
    if (!pic) return;
    let cancelled = false;
    extractPigment(pic).then((hex) => {
      if (!cancelled) setPigment(hex);
    });
    return () => {
      cancelled = true;
    };
  }, [artistQuery.data?.picture]);

  if (artistQuery.isLoading) {
    return (
      <main className="flex flex-col gap-4 px-[20px] pt-8">
        <Skeleton className="h-[200px] w-full" />
        <Skeleton className="h-[64px] w-full" />
        <Skeleton className="h-[64px] w-full" />
      </main>
    );
  }

  if (artistQuery.isError || !artistQuery.data) {
    return (
      <main className="px-[20px] pt-10">
        <ErrorCard onRetry={() => void artistQuery.refetch()} />
      </main>
    );
  }

  const artist = artistQuery.data;
  const topTracks = topTracksQuery.data ?? [];
  const albums = albumsQuery.data ?? [];
  const headerBg =
    theme === 'dark'
      ? { background: `linear-gradient(180deg, ${pigment}44 0%, var(--paper) 100%)` }
      : { background: `linear-gradient(180deg, ${pigment} 0%, var(--paper) 100%)` };

  return (
    <main className="flex flex-col gap-6 pb-8">
      <header
        style={headerBg}
        className="flex flex-col gap-4 px-[20px] pt-[calc(18px+env(safe-area-inset-top,0px))] pb-6"
      >
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Kembali"
          className="nb-press flex h-[44px] w-[44px] items-center justify-center rounded-full border-[2px] border-[var(--ink)] bg-[var(--card)] text-[var(--ink)] shadow-[var(--shadow-sm)] cursor-pointer"
        >
          <ArrowLeft size={20} weight="bold" aria-hidden="true" />
        </button>

        <div className="flex items-end justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-full border-[3px] border-[var(--ink)] bg-[var(--card)] shadow-[var(--shadow-md)]">
              <Image
                src={artist.picture}
                alt={`Foto artis ${artist.name}`}
                fill
                priority
                sizes="88px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="font-[family-name:var(--font-mono)] text-[11px] font-bold uppercase tracking-wider text-[var(--ink)]">
                ARTIS
              </p>
              <h1 className="truncate font-[family-name:var(--font-display)] text-[28px] font-extrabold leading-tight tracking-[-0.02em]">
                {artist.name}
              </h1>
              {typeof artist.nbFan === 'number' && (
                <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[12px] font-bold tabular-nums text-[var(--ink)]">
                  {artist.nbFan.toLocaleString('id-ID')} penggemar
                </p>
              )}
            </div>
          </div>

          {topTracks.length > 0 && (
            <Button
              variant="primary"
              size="play"
              aria-label={`Putar lagu populer ${artist.name}`}
              onClick={() => playTrack(topTracks[0], topTracks, artist.name)}
              className="shrink-0"
            >
              <Play size={28} weight="fill" className="translate-x-[2px]" aria-hidden="true" />
            </Button>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void toggleFollowArtist(artist)}
            aria-pressed={isFollowing}
            className={cn(
              'nb-press inline-flex min-h-[44px] items-center gap-2 rounded-full border-[2.5px] border-[var(--ink)] px-4 py-2 text-[14px] font-bold shadow-[var(--shadow-sm)] cursor-pointer',
              isFollowing
                ? 'bg-[var(--now)] text-[#121212]'
                : 'bg-[var(--card)] text-[var(--ink)]',
            )}
          >
            {isFollowing ? (
              <Check size={17} weight="bold" aria-hidden="true" />
            ) : (
              <UserPlus size={17} weight="bold" aria-hidden="true" />
            )}
            <span>{isFollowing ? 'Mengikuti' : 'Ikuti'}</span>
          </button>
        </div>
      </header>

      <section className="flex flex-col gap-2 px-[20px]">
        <h2 className="font-[family-name:var(--font-display)] text-[20px] font-bold">
          Lagu populer
        </h2>
        {topTracksQuery.isLoading ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-[64px] w-full" />
            <Skeleton className="h-[64px] w-full" />
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            {topTracks.slice(0, 10).map((track) => (
              <TrackRow
                key={track.id}
                track={track}
                queue={topTracks}
                sourceLabel={artist.name}
                showLikeButton
              />
            ))}
          </div>
        )}
      </section>

      {albums.length > 0 && (
        <section className="flex flex-col gap-3 px-[20px]">
          <h2 className="font-[family-name:var(--font-display)] text-[20px] font-bold">Album</h2>
          <div className="grid grid-cols-2 gap-[12px] py-1">
            {albums.slice(0, 8).map((album, idx) => (
              <AlbumCard
                key={album.id}
                title={album.title}
                subtitle={album.releaseDate ? album.releaseDate.slice(0, 4) : 'Album'}
                imageUrl={album.coverBig || album.cover}
                href={`/album/${album.id}`}
                tiltIndex={idx}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
