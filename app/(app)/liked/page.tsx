'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, Heart, Play } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { TrackRow } from '@/components/music/TrackRow';
import { useLibraryStore } from '@/stores/library';
import { usePlayerStore } from '@/stores/player';
import { usePreferencesStore } from '@/stores/preferences';
import { toTrack } from '@/types/music';

export default function LikedSongsPage() {
  const router = useRouter();
  const likedTracks = useLibraryStore((s) => s.likedTracks);
  const hydrated = useLibraryStore((s) => s.hydrated);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const theme = usePreferencesStore((s) => s.theme);

  if (!hydrated) {
    return (
      <main className="flex flex-col gap-4 px-[20px] pt-8">
        <Skeleton className="h-[150px] w-full" />
        <Skeleton className="h-[64px] w-full" />
        <Skeleton className="h-[64px] w-full" />
      </main>
    );
  }

  const tracks = likedTracks.map(toTrack);
  const headerBg =
    theme === 'dark'
      ? { background: 'linear-gradient(180deg, #FF5C8A44 0%, var(--paper) 100%)' }
      : { background: 'linear-gradient(180deg, #FF5C8A 0%, var(--paper) 100%)' };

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

        <div className="flex items-end justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-[12px] border-[2.5px] border-[var(--ink)] bg-[var(--paper)] shadow-[var(--shadow-md)]">
              <Heart size={36} weight="fill" className="text-[var(--love)]" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-[28px] font-extrabold leading-tight tracking-[-0.02em]">
                Liked Songs
              </h1>
              <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[13px] font-bold tabular-nums text-[var(--ink)]">
                {tracks.length} lagu
              </p>
            </div>
          </div>

          {tracks.length > 0 && (
            <Button
              variant="primary"
              size="play"
              aria-label="Putar semua lagu disukai"
              onClick={() => playTrack(tracks[0], tracks, 'Liked Songs')}
              className="shrink-0"
            >
              <Play size={28} weight="fill" className="translate-x-[2px]" aria-hidden="true" />
            </Button>
          )}
        </div>
      </header>

      <section className="px-[20px] pt-2">
        {tracks.length === 0 ? (
          <EmptyState
            title="Belum ada lagu disukai"
            description="Tekan ikon hati pada lagu favoritmu agar langsung muncul di sini."
            actionLabel="Cari lagu"
            onAction={() => router.push('/search')}
          />
        ) : (
          <div className="flex flex-col gap-1">
            {tracks.map((track) => (
              <TrackRow
                key={track.id}
                track={track}
                queue={tracks}
                sourceLabel="Liked Songs"
                showLikeButton
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
