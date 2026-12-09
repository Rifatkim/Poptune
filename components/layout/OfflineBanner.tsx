'use client';

import { useEffect, useState } from 'react';
import { WifiSlash } from '@phosphor-icons/react';

export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const sync = () => setIsOffline(!navigator.onLine);
    sync();
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="z-50 flex w-full shrink-0 items-center justify-center gap-2 border-b-[2px] border-[var(--ink)] bg-[var(--danger)] px-4 py-2 text-xs font-extrabold text-[#121212]"
    >
      <WifiSlash size={16} weight="bold" aria-hidden="true" />
      <span>Kamu sedang offline</span>
    </div>
  );
}
