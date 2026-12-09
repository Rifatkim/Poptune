'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { usePreferencesStore } from '@/stores/preferences';

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  const theme = usePreferencesStore((s) => s.theme);
  const reducedMotion = usePreferencesStore((s) => s.reducedMotion);
  const hydrate = usePreferencesStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.reducedMotion = reducedMotion ? 'true' : 'false';

    const color = theme === 'dark' ? '#141414' : '#FFF4E2';
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])')
      ?? document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', color);
    }
  }, [theme, reducedMotion]);

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
        {children}
      </MotionConfig>
    </QueryClientProvider>
  );
}
