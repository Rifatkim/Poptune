'use client';

import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export function Chip({ active = false, className, children, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        'nb-press inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full border-[2px] border-[var(--ink)] px-4 text-[14px] font-bold cursor-pointer',
        active
          ? 'bg-[var(--ink)] text-[var(--paper)] shadow-none'
          : 'bg-[var(--card)] text-[var(--ink)] shadow-[var(--shadow-sm)]',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
