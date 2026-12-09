'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { QRCodeSVG } from 'qrcode.react';

export function MobileFrame({ children }: { children: ReactNode }) {
  const [currentUrl, setCurrentUrl] = useState('https://poptune.app');

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location?.href) {
      setCurrentUrl(window.location.href);
    }
  }, []);

  return (
    <div className="min-h-[100dvh] w-full md:desktop-paper-backdrop md:flex md:items-center md:justify-center md:gap-10 md:px-8 md:py-6">
      <div
        data-testid="mobile-phone-frame"
        className="relative mx-auto flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-[var(--paper)] text-[var(--ink)] md:mx-0 md:h-[min(860px,92dvh)] md:rounded-[28px] md:border-[3px] md:border-[var(--ink)] md:shadow-[8px_8px_0_var(--ink)]"
      >
        {children}
      </div>

      <aside className="hidden max-w-[240px] flex-col items-start gap-4 md:flex">
        <div className="inline-flex items-center gap-2 rounded-full border-[2px] border-[var(--ink)] bg-[var(--now)] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#121212] shadow-[var(--shadow-sm)]">
          Mobile First UI
        </div>
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-extrabold leading-tight tracking-[-0.02em]">
          Poptune
        </h2>
        <p className="text-sm font-medium text-[var(--ink-muted)]">
          Paling nyaman dibuka di HP
        </p>
        <div
          data-testid="desktop-qr"
          className="rounded-[12px] border-[2.5px] border-[var(--ink)] bg-[#FFFFFF] p-3 shadow-[var(--shadow-md)]"
        >
          <QRCodeSVG value={currentUrl} size={136} fgColor="#121212" bgColor="#FFFFFF" />
        </div>
        <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
          Pindai QR untuk membuka Poptune di ponselmu, atau coba langsung di bingkai layar di sebelah kiri.
        </p>
      </aside>
    </div>
  );
}
