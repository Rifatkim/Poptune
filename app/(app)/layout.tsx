'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AudioController } from '@/components/music/AudioController';
import { BottomNav } from '@/components/music/BottomNav';
import { MiniPlayer } from '@/components/music/MiniPlayer';
import { TrackActionSheet } from '@/components/music/TrackActionSheet';
import { AddToPlaylistSheet } from '@/components/music/AddToPlaylistSheet';
import { GuestNudgeSheet } from '@/components/auth/GuestNudgeSheet';
import { ToastViewport } from '@/components/ui/ToastViewport';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthStore } from '@/stores/auth';
import { useLibraryStore } from '@/stores/library';

export default function AppShellLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const authStatus = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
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
    } else if (authStatus === 'guest') {
      void loadLibrary('guest');
    } else if (authStatus === 'authenticated' && user) {
      void loadLibrary('authenticated', user.id);
    }
  }, [authStatus, user, router, loadLibrary]);

  const isNowPlaying = pathname === '/now-playing';

  if (authStatus === 'loading' || authStatus === 'unauthenticated') {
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

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
        {children}
      </div>

      {!isNowPlaying && (
        <>
          <MiniPlayer />
          <BottomNav />
        </>
      )}

      <TrackActionSheet />
      <AddToPlaylistSheet />
      <GuestNudgeSheet />
    </div>
  );
}
