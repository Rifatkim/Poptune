import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  shadow?: 'sm' | 'md' | 'lg' | 'none';
}

const SHADOWS = {
  sm: 'shadow-[var(--shadow-sm)]',
  md: 'shadow-[var(--shadow-md)]',
  lg: 'shadow-[var(--shadow-lg)]',
  none: 'shadow-none',
};

export function Card({ className, shadow = 'sm', ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-[12px] border-[2.5px] border-[var(--ink)] bg-[var(--card)] text-[var(--ink)]',
        SHADOWS[shadow],
        className,
      )}
      {...props}
    />
  );
}
