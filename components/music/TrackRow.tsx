'use client';

import { memo } from 'react';
import Image from 'next/image';
import { DotsThree, Heart, Trash } from '@phosphor-icons/react';
import { Equalizer } from '@/components/music/Equalizer';
import { formatTime, usePlayerStore } from '@/stores/player';
import { useLibraryStore } from '@/stores/library';
import { useUISheetsStore } from '@/stores/ui-sheets';
import type { Track } from '@/types/music';
import { cn } from '@/lib/cn';

export interface TrackRowProps {
  track: Track;
  queue?: Track[];
  sourceLabel?: string;
  showLikeButton?: boolean;
  onRemoveFromPlaylist?: () => void;
}

export const TrackRow = memo(function TrackRow({
  track,
  queue,
  sourceLabel = 'Poptune',
  showLikeButton = false,
  onRemoveFromPlaylist,
}: TrackRowProps) {
  const isActive = usePlayerStore((s) => s.currentTrack?.id === track.id);
  const isPlaying = usePlayerStore(
    (s) => s.currentTrack?.id === track.id && s.status === 'playing',
  );
  const playTrack = usePlayerStore((s) => s.playTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);

  const isLiked = useLibraryStore((s) =>
    showLikeButton ? s.likedTracks.some((t) => t.id === track.id) : false,
  );
  const toggleLike = useLibraryStore((s) => s.toggleLike);
  const openTrackActions = useUISheetsStore((s) => s.openTrackActions);

  const handlePlay = () => {
    if (isActive) {
      togglePlay();
    } else {
      playTrack(track, queue ?? [track], sourceLabel);
    }
  };

  return (
    <div
      data-testid={`track-row-${track.id}`}
      className={cn(
        'flex min-h-[64px] w-full items-center gap-2 rounded-[12px] border-[2px] px-2.5 py-2 transition-colors',
        isActive
          ? 'border-[var(--ink)] bg-[var(--now)] text-[#121212] shadow-[var(--shadow-sm)]'
          : 'border-transparent bg-transparent text-[var(--ink)]',
      )}
    >
      <button
        type="button"
        onClick={handlePlay}
        aria-label={`Putar ${track.title} oleh ${track.artist.name}`}
        className="flex min-h-[48px] min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
      >
        <div className="relative h-[48px] w-[48px] shrink-0 overflow-hidden rounded-[8px] border-[2px] border-[var(--ink)] bg-[var(--card)]">
          <Image
            src={track.album.cover}
            alt={`Cover album ${track.album.title}`}
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-[15px] font-semibold leading-snug">{track.title}</p>
            {isActive && <Equalizer paused={!isPlaying} className="shrink-0" />}
          </div>
          <p
            className={cn(
              'mt-0.5 truncate text-[13px] font-medium',
              isActive ? 'text-[#121212]/80' : 'text-[var(--ink-muted)]',
            )}
          >
            {track.artist.name}
          </p>
        </div>

        <span
          className={cn(
            'shrink-0 pl-1 font-[family-name:var(--font-mono)] text-[12px] font-bold tabular-nums',
            isActive ? 'text-[#121212]' : 'text-[var(--ink-muted)]',
          )}
        >
          {formatTime(track.duration)}
        </span>
      </button>

      {showLikeButton && (
        <button
          type="button"
          onClick={() => void toggleLike(track)}
          aria-label={isLiked ? `Hapus ${track.title} dari disukai` : `Sukai ${track.title}`}
          aria-pressed={isLiked}
          className={cn(
            'nb-press flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border-[2px] cursor-pointer',
            isLiked
              ? 'border-[var(--ink)] bg-[var(--love)] text-[#121212]'
              : 'border-transparent text-current',
          )}
        >
          <Heart size={19} weight={isLiked ? 'fill' : 'bold'} aria-hidden="true" />
        </button>
      )}

      {onRemoveFromPlaylist && (
        <button
          type="button"
          onClick={onRemoveFromPlaylist}
          aria-label={`Hapus ${track.title} dari playlist`}
          className="nb-press flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-current cursor-pointer"
        >
          <Trash size={19} weight="bold" aria-hidden="true" />
        </button>
      )}

      <button
        type="button"
        onClick={() => openTrackActions(track)}
        aria-label={`Opsi lagu ${track.title}`}
        className="nb-press flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-current cursor-pointer"
      >
        <DotsThree size={22} weight="bold" aria-hidden="true" />
      </button>
    </div>
  );
});
