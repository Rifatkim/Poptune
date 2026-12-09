'use client';

import {
  Pause,
  Play,
  Repeat,
  RepeatOnce,
  Shuffle,
  SkipBack,
  SkipForward,
  SpinnerGap,
} from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { usePlayerStore } from '@/stores/player';
import { cn } from '@/lib/cn';

export function PlayerControls() {
  const status = usePlayerStore((s) => s.status);
  const shuffle = usePlayerStore((s) => s.shuffle);
  const repeat = usePlayerStore((s) => s.repeat);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const cycleRepeat = usePlayerStore((s) => s.cycleRepeat);

  const isPlaying = status === 'playing';
  const isLoading = status === 'loading';

  return (
    <div className="flex w-full items-center justify-between gap-2">
      <button
        type="button"
        onClick={toggleShuffle}
        aria-label={shuffle ? 'Matikan acak' : 'Aktifkan acak'}
        aria-pressed={shuffle}
        className={cn(
          'nb-press flex h-[44px] w-[44px] items-center justify-center rounded-full border-[2px] cursor-pointer',
          shuffle
            ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]'
            : 'border-transparent text-[var(--ink)]',
        )}
      >
        <Shuffle size={22} weight="bold" aria-hidden="true" />
      </button>

      <Button
        variant="icon"
        onClick={prev}
        aria-label="Lagu sebelumnya"
        className="h-[48px] w-[48px]"
      >
        <SkipBack size={22} weight="fill" aria-hidden="true" />
      </Button>

      <Button
        variant="primary"
        size="play"
        onClick={togglePlay}
        aria-label={isPlaying ? 'Jeda lagu' : 'Putar lagu'}
      >
        {isLoading ? (
          <SpinnerGap size={30} weight="bold" className="animate-spin" aria-hidden="true" />
        ) : isPlaying ? (
          <Pause size={30} weight="fill" aria-hidden="true" />
        ) : (
          <Play size={30} weight="fill" className="translate-x-[2px]" aria-hidden="true" />
        )}
      </Button>

      <Button
        variant="icon"
        onClick={next}
        aria-label="Lagu berikutnya"
        className="h-[48px] w-[48px]"
      >
        <SkipForward size={22} weight="fill" aria-hidden="true" />
      </Button>

      <button
        type="button"
        onClick={cycleRepeat}
        aria-label={
          repeat === 'off'
            ? 'Ulangi semua'
            : repeat === 'all'
              ? 'Ulangi satu lagu'
              : 'Matikan ulangi'
        }
        aria-pressed={repeat !== 'off'}
        className={cn(
          'nb-press flex h-[44px] w-[44px] items-center justify-center rounded-full border-[2px] cursor-pointer',
          repeat !== 'off'
            ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]'
            : 'border-transparent text-[var(--ink)]',
        )}
      >
        {repeat === 'one' ? (
          <RepeatOnce size={22} weight="bold" aria-hidden="true" />
        ) : (
          <Repeat size={22} weight="bold" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
