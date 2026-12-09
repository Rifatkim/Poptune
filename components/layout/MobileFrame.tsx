import type { ReactNode } from 'react';

export function MobileFrame({ children }: { children: ReactNode }) {
  return (
    <div className="desktop-paper-backdrop min-h-[100dvh] w-full md:flex md:items-center md:justify-center md:px-8 md:py-6">
      <div
        data-testid="mobile-phone-frame"
        className="relative mx-auto flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-[var(--paper)] text-[var(--ink)] md:h-[min(860px,92dvh)] md:rounded-[28px] md:border-[3px] md:border-[var(--ink)] md:shadow-[8px_8px_0_var(--ink)]"
      >
        {children}
      </div>
    </div>
  );
}
