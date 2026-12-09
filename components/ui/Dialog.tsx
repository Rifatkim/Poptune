'use client';

import type { ReactNode } from 'react';
import * as RadixDialog from '@radix-ui/react-dialog';
import { X } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function Dialog({ open, onOpenChange, title, description, children, className }: DialogProps) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-50 bg-black/55" />
        <RadixDialog.Content
          className={cn(
            'fixed top-1/2 left-1/2 z-50 w-[calc(100%-40px)] max-w-[390px] -translate-x-1/2 -translate-y-1/2 rounded-[16px] border-[2.5px] border-[var(--ink)] bg-[var(--card)] p-5 text-[var(--ink)] shadow-[var(--shadow-lg)] focus:outline-none',
            className,
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <RadixDialog.Title className="font-[family-name:var(--font-display)] text-[22px] font-extrabold leading-tight">
                {title}
              </RadixDialog.Title>
              {description && (
                <RadixDialog.Description className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-muted)]">
                  {description}
                </RadixDialog.Description>
              )}
            </div>
            <RadixDialog.Close asChild>
              <button
                type="button"
                aria-label="Tutup dialog"
                className="nb-press flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border-[2px] border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] cursor-pointer"
              >
                <X size={18} weight="bold" aria-hidden="true" />
              </button>
            </RadixDialog.Close>
          </div>
          <div className="mt-4">{children}</div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
