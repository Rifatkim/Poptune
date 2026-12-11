'use client';

import { useEffect, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { AudioController } from '@/components/music/AudioController';
import { BottomNav } from '@/components/music/BottomNav';
import { MiniPlayer } from '@/components/music/MiniPlayer';
import { ToastViewport } from '@/components/ui/ToastViewport';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthStore } from '@/stores/auth';
import { useLibraryStore } from '@/stores/library';
import { usePlayerStore } from '@/stores/player';
import { useUISheetsStore } from '@/stores/ui-sheets';

const TrackActionSheet = dynamic(
  () => import('@/components/music/TrackActionSheet').then((m) => m.TrackActionSheet),
  { ssr: false },
);
const AddToPlaylistSheet = dynamic(
  () => import('@/components/music/AddToPlaylistSheet').then((m) => m.AddToPlaylistSheet),
  { ssr: false },
);
const GuestNudgeSheet = dynamic(
  () => import('@/components/auth/GuestNudgeSheet').then((m) => m.GuestNudgeSheet),
  { ssr: false },
);

function GlobalSheets() {
  const [ready, setReady] = useState(false);
  const needsImmediate = useUISheetsStore(
    (s) => s.actionTrack !== null || s.addToPlaylistTrack !== null,
  );
  const guestNudgeOpen = useAuthStore((s) => s.guestNudgeOpen);

  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(() => setReady(true), { timeout: 600 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => setReady(true), 120);
    return () => window.clearTimeout(timer);
  }, []);

  if (!ready && !needsImmediate && !guestNudgeOpen) return null;

  return (
    <>
      <TrackActionSheet />
      <AddToPlaylistSheet />
      <GuestNudgeSheet />
    </>
  );
}

export default function AppShellLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const authStatus = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const needsOnboarding = useAuthStore((s) => s.needsOnboarding);
  const hydrateAuth = useAuthStore((s) => s.hydrate);

  const loadLibrary = useLibraryStore((s) => s.load);
  const recordRecentPlay = useLibraryStore((s) => s.recordRecentPlay);
  const flushPendingDeletes = useLibraryStore((s) => s.flushPendingDeletes);

  useEffect(() => {
    void hydrateAuth();
  }, [hydrateAuth]);

  useEffect(() => {
    const handlePageHide = () => {
      void flushPendingDeletes();
    };
    window.addEventListener('pagehide', handlePageHide);
    return () => window.removeEventListener('pagehide', handlePageHide);
  }, [flushPendingDeletes]);

  useEffect(() => {
    if (authStatus === 'unauthenticated') {
      router.replace('/welcome');
    } else if (authStatus === 'authenticated' && needsOnboarding) {
      router.replace('/onboarding');
    } else if (authStatus === 'guest') {
      void loadLibrary('guest');
    } else if (authStatus === 'authenticated' && user) {
      void loadLibrary('authenticated', user.id);
    }
  }, [authStatus, needsOnboarding, user, router, loadLibrary]);

  const isNowPlaying = pathname === '/now-playing';
  const hasCurrentTrack = usePlayerStore((s) => s.currentTrack !== null);

  if (authStatus === 'unauthenticated') {
    return (
      <div className="flex flex-1 flex-col gap-4 px-5 pt-10">
        <Skeleton className="h-10 w-48" />
        <div className="flex gap-2">
          <Skeleton className="h-11 w-24 rounded-full" />
          <Skeleton className="h-11 w-24 rounded-full" />
        </div>
        <div className="grid grid-cols-2 gap-3 pt-2">
          <Skeleton className="aspect-square w-full" />
          <Skeleton className="aspect-square w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[var(--paper)]">
      <ToastViewport />
      <AudioController onTrackStarted={recordRecentPlay} />

      <div
        className={
          isNowPlaying
            ? 'min-h-0 flex-1 overflow-y-auto overscroll-contain'
            : hasCurrentTrack
              ? 'min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[156px]'
              : 'min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[92px]'
        }
      >
        {children}
      </div>

      <div
        className={
          isNowPlaying
            ? 'hidden'
            : 'pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col gap-2 px-3 pb-[calc(10px+env(safe-area-inset-bottom,0px))]'
        }
      >
        <MiniPlayer />
        <BottomNav />
      </div>

      <GlobalSheets />
    </div>
  );
}
