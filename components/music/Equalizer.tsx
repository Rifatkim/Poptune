'use client';

import { cn } from '@/lib/cn';

export function Equalizer({ paused = false, className }: { paused?: boolean; className?: string }) {
  return (
    <span
      data-testid="equalizer"
      aria-label={paused ? 'Dijeda' : 'Sedang diputar'}
      className={cn('inline-flex h-[16px] items-end gap-[2.5px]', className)}
    >
      <span
        className={cn(
          'w-[3px] rounded-[1px] bg-[#121212]',
          paused ? 'h-[6px]' : 'h-[14px] animate-eq-1',
        )}
      />
      <span
        className={cn(
          'w-[3px] rounded-[1px] bg-[#121212]',
          paused ? 'h-[12px]' : 'h-[16px] animate-eq-2',
        )}
      />
      <span
        className={cn(
          'w-[3px] rounded-[1px] bg-[#121212]',
          paused ? 'h-[8px]' : 'h-[12px] animate-eq-3',
        )}
      />
    </span>
  );
}
