import { cn } from '@/lib/cn';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-skeleton rounded-[12px] border-[2px] border-dashed border-[var(--ink)]/45 bg-[var(--card)]',
        className,
      )}
    />
  );
}
