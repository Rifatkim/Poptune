'use client';

import { Button } from '@/components/ui/Button';

export interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[12px] border-[2.5px] border-dashed border-[var(--ink)] bg-[var(--card)] px-6 py-8 text-center">
      <svg
        width="64"
        height="64"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="mb-3"
      >
        <circle cx="32" cy="32" r="24" stroke="currentColor" strokeWidth="3" />
        <circle cx="32" cy="32" r="10" fill="var(--now)" stroke="currentColor" strokeWidth="3" />
        <circle cx="32" cy="32" r="3" fill="currentColor" />
        <path d="M46 14L54 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <h3 className="font-[family-name:var(--font-display)] text-[20px] font-bold leading-snug">
        {title}
      </h3>
      <p className="mt-1.5 max-w-[260px] text-[14px] leading-relaxed text-[var(--ink-muted)]">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
