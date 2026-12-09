'use client';

import Image from 'next/image';
import { Sheet } from '@/components/ui/Sheet';
import { Equalizer } from '@/components/music/Equalizer';
import { usePlayerStore } from '@/stores/player';
import { cn } from '@/lib/cn';

export function QueueSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queue = usePlayerStore((s) => s.queue);
  const queueIndex = usePlayerStore((s) => s.queueIndex);
  const status = usePlayerStore((s) => s.status);
  const playAtIndex = usePlayerStore((s) => s.playAtIndex);

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Antrean putar"
      description={`${queue.length} lagu dalam antrean`}
    >
      <div className="flex flex-col gap-2">
        {queue.map((track, idx) => {
          const isCurrent = idx === queueIndex;
          return (
            <button
              key={`${track.id}-${idx}`}
              type="button"
              onClick={() => {
                playAtIndex(idx);
                onOpenChange(false);
              }}
              className={cn(
                'nb-press flex min-h-[56px] w-full items-center gap-3 rounded-[12px] border-[2px] px-3 py-2 text-left cursor-pointer',
                isCurrent
                  ? 'border-[var(--ink)] bg-[var(--now)] text-[#121212] shadow-[var(--shadow-sm)]'
                  : 'border-[var(--ink)]/25 bg-[var(--paper)] text-[var(--ink)]',
              )}
            >
              <div className="relative h-[40px] w-[40px] shrink-0 overflow-hidden rounded-[8px] border-[2px] border-[var(--ink)]">
                <Image
                  src={track.album.cover}
                  alt={`Cover ${track.album.title}`}
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-bold">{track.title}</p>
                <p
                  className={cn(
                    'truncate text-[12px]',
                    isCurrent ? 'text-[#121212]/80' : 'text-[var(--ink-muted)]',
                  )}
                >
                  {track.artist.name}
                </p>
              </div>
              {isCurrent && <Equalizer paused={status !== 'playing'} />}
            </button>
          );
        })}
      </div>
    </Sheet>
  );
}
