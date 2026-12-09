'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Play } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { TrackRow } from '@/components/music/TrackRow';
import { getAlbum } from '@/lib/deezer';
import { extractPigment, getFallbackPigment } from '@/lib/pigment';
import { usePlayerStore } from '@/stores/player';
import { usePreferencesStore } from '@/stores/preferences';

export default function AlbumDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const albumId = Number(params.id);

  const playTrack = usePlayerStore((s) => s.playTrack);
  const theme = usePreferencesStore((s) => s.theme);
  const [pigment, setPigment] = useState(() => getFallbackPigment(String(albumId)));

  const albumQuery = useQuery({
    queryKey: ['album', albumId],
    queryFn: () => getAlbum(albumId),
    enabled: Number.isFinite(albumId) && albumId > 0,
  });

  useEffect(() => {
    const cover = albumQuery.data?.coverBig || albumQuery.data?.cover;
    if (!cover) return;
    let cancelled = false;
    extractPigment(cover).then((hex) => {
      if (!cancelled) setPigment(hex);
    });
    return () => {
      cancelled = true;
    };
  }, [albumQuery.data?.coverBig, albumQuery.data?.cover]);

  if (albumQuery.isLoading) {
    return (
      <main className="flex flex-col gap-4 px-[20px] pt-8">
        <Skeleton className="h-[220px] w-full" />
        <Skeleton className="h-[64px] w-full" />
        <Skeleton className="h-[64px] w-full" />
        <Skeleton className="h-[64px] w-full" />
      </main>
    );
  }

  if (albumQuery.isError || !albumQuery.data) {
    return (
      <main className="px-[20px] pt-10">
        <ErrorCard onRetry={() => void albumQuery.refetch()} />
      </main>
    );
  }

  const album = albumQuery.data;
  const tracks = album.tracks ?? [];
  const headerBg =
    theme === 'dark'
      ? { background: `linear-gradient(180deg, ${pigment}44 0%, var(--paper) 100%)` }
      : { background: `linear-gradient(180deg, ${pigment} 0%, var(--paper) 100%)` };

  return (
    <main className="flex flex-col pb-8">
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

        <div className="mx-auto relative aspect-square w-[210px] overflow-hidden rounded-[14px] border-[3px] border-[var(--ink)] bg-[var(--card)] shadow-[var(--shadow-md)]">
          <Image
            src={album.coverBig || album.cover}
            alt={`Cover album ${album.title}`}
            fill
            priority
            sizes="210px"
            className="object-cover"
          />
        </div>

        <div className="flex items-end justify-between gap-3 pt-1">
          <div className="min-w-0 flex-1">
            <p className="font-[family-name:var(--font-mono)] text-[11px] font-bold uppercase tracking-wider text-[var(--ink)]">
              ALBUM {album.releaseDate ? `• ${album.releaseDate.slice(0, 4)}` : ''}
            </p>
            <h1 className="mt-0.5 font-[family-name:var(--font-display)] text-[26px] font-extrabold leading-tight tracking-[-0.02em]">
              {album.title}
            </h1>
            {album.artist && (
              <Link
                href={`/artist/${album.artist.id}`}
                className="mt-1 inline-flex min-h-[44px] items-center text-[15px] font-extrabold text-[var(--ink)] underline decoration-2 underline-offset-4"
              >
                {album.artist.name}
              </Link>
            )}
          </div>

          {tracks.length > 0 && (
            <Button
              variant="primary"
              size="play"
              aria-label={`Putar album ${album.title}`}
              onClick={() => playTrack(tracks[0], tracks, album.title)}
              className="shrink-0"
            >
              <Play size={28} weight="fill" className="translate-x-[2px]" aria-hidden="true" />
            </Button>
          )}
        </div>
      </header>

      <section className="flex flex-col gap-1 px-[20px] pt-2">
        {tracks.map((track) => (
          <TrackRow
            key={track.id}
            track={track}
            queue={tracks}
            sourceLabel={album.title}
            showLikeButton
          />
        ))}
      </section>
    </main>
  );
}
