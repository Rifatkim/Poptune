'use client';

import type { ReactNode } from 'react';
import * as RadixDialog from '@radix-ui/react-dialog';
import { X } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function Sheet({ open, onOpenChange, title, description, children, className }: SheetProps) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-50 bg-black/55" />
        <RadixDialog.Content
          className={cn(
            'fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[85dvh] w-full max-w-[430px] flex-col rounded-t-[20px] border-t-[2.5px] border-x-[2.5px] border-[var(--ink)] bg-[var(--card)] text-[var(--ink)] shadow-[0_-6px_0_var(--ink)] focus:outline-none',
            className,
          )}
        >
          <div className="flex flex-col items-center pt-2.5 pb-2">
            <div className="h-[5px] w-[42px] rounded-full bg-[var(--ink)]" aria-hidden="true" />
          </div>
          <div className="flex items-start justify-between gap-3 border-b-[2px] border-[var(--ink)] px-5 pb-3">
            <div className="min-w-0">
              <RadixDialog.Title className="font-[family-name:var(--font-display)] text-[20px] font-bold leading-snug">
                {title}
              </RadixDialog.Title>
              {description && (
                <RadixDialog.Description className="mt-0.5 text-[13px] text-[var(--ink-muted)]">
                  {description}
                </RadixDialog.Description>
              )}
            </div>
            <RadixDialog.Close asChild>
              <button
                type="button"
                aria-label="Tutup"
                className="nb-press flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border-[2px] border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] cursor-pointer"
              >
                <X size={18} weight="bold" aria-hidden="true" />
              </button>
            </RadixDialog.Close>
          </div>
          <div className="overflow-y-auto overscroll-contain px-5 pt-4 pb-[calc(20px+env(safe-area-inset-bottom,0px))]">
            {children}
          </div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
