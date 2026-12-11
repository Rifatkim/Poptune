'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Pause, Play, SpinnerGap } from '@phosphor-icons/react';
import { pigmentToTint } from '@/lib/pigment';
import { useLibraryStore } from '@/stores/library';
import { usePlayerStore } from '@/stores/player';
import { usePreferencesStore } from '@/stores/preferences';
import { cn } from '@/lib/cn';

function MiniPlayerProgressBar() {
  const currentTime = usePlayerStore((s) => s.currentTime);
  const duration = usePlayerStore((s) => s.duration);
  const progressPct = Math.min(100, Math.max(0, (currentTime / (duration || 30)) * 100));

  return (
    <div className="h-[3px] w-full bg-[var(--ink)]/20" aria-hidden="true">
      <div
        className="h-full bg-[var(--ink)] transition-[width] duration-150 ease-linear"
        style={{ width: `${progressPct}%` }}
      />
    </div>
  );
}

export function MiniPlayer() {
  const touchStartX = useRef<number | null>(null);

  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const status = usePlayerStore((s) => s.status);
  const pigment = usePlayerStore((s) => s.pigment);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);

  const currentTrackId = currentTrack?.id;
  const isLiked = useLibraryStore((s) =>
    currentTrackId !== undefined ? s.likedTracks.some((t) => t.id === currentTrackId) : false,
  );
  const toggleLike = useLibraryStore((s) => s.toggleLike);
  const theme = usePreferencesStore((s) => s.theme);

  if (!currentTrack) return null;

  const isPlaying = status === 'playing';
  const isLoading = status === 'loading';
  const bgColor = theme === 'dark' ? '#24221F' : pigmentToTint(pigment, 0.72);

  return (
    <div
      data-testid="mini-player"
      style={{ backgroundColor: bgColor }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const delta = endX - touchStartX.current;
        touchStartX.current = null;
        if (delta < -48) next();
        else if (delta > 48) prev();
      }}
      className="pointer-events-auto relative z-30 w-full shrink-0 touch-pan-y overflow-hidden rounded-[20px] border-[2.5px] border-[var(--ink)] text-[var(--ink)] shadow-[var(--shadow-md)]"
    >
      <MiniPlayerProgressBar />

      <div className="flex items-center gap-2.5 px-3 py-2">
        <Link
          href="/now-playing"
          prefetch={true}
          aria-label={`Buka layar sedang diputar: ${currentTrack.title} oleh ${currentTrack.artist.name}`}
          className="flex min-w-0 flex-1 items-center gap-3"
        >
          <div className="relative h-[44px] w-[44px] shrink-0 overflow-hidden rounded-[8px] border-[2px] border-[var(--ink)] bg-[var(--card)]">
            <Image
              src={currentTrack.album.cover}
              alt={`Cover album ${currentTrack.album.title}`}
              fill
              sizes="44px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-bold leading-tight">{currentTrack.title}</p>
            <p className="truncate text-[12px] font-medium text-[var(--ink-muted)]">
              {currentTrack.artist.name}
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => void toggleLike(currentTrack)}
          aria-label={isLiked ? 'Hapus dari disukai' : 'Sukai lagu'}
          aria-pressed={isLiked}
          className={cn(
            'nb-press flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border-[2px] border-[var(--ink)] cursor-pointer',
            isLiked ? 'bg-[var(--love)] text-[#121212]' : 'bg-[var(--card)] text-[var(--ink)]',
          )}
        >
          <Heart size={20} weight={isLiked ? 'fill' : 'bold'} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Jeda lagu' : 'Putar lagu'}
          className="nb-press flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border-[2px] border-[var(--ink)] bg-[var(--now)] text-[#121212] shadow-[2px_2px_0_var(--ink)] cursor-pointer"
        >
          {isLoading ? (
            <SpinnerGap size={20} weight="bold" className="animate-spin" aria-hidden="true" />
          ) : isPlaying ? (
            <Pause size={20} weight="fill" aria-hidden="true" />
          ) : (
            <Play size={20} weight="fill" className="translate-x-[1px]" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
