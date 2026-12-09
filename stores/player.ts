'use client';

import { create } from 'zustand';
import { getTrack } from '@/lib/deezer';
import { getFallbackPigment } from '@/lib/pigment';
import { useToastStore } from '@/stores/toast';
import type { Track } from '@/types/music';

export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error';
export type RepeatMode = 'off' | 'all' | 'one';

interface PlayerState {
  status: PlayerStatus;
  currentTrack: Track | null;
  queue: Track[];
  queueIndex: number;
  sourceLabel: string;
  currentTime: number;
  duration: number;
  shuffle: boolean;
  repeat: RepeatMode;
  pigment: string;
  hasRetriedPreview: boolean;
  isRefreshingPreview: boolean;
  pendingSeek: number | null;
  playTrack: (track: Track, queue?: Track[], sourceLabel?: string) => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (seconds: number) => void;
  consumePendingSeek: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  playAtIndex: (index: number) => void;
  setStatus: (status: PlayerStatus) => void;
  setProgress: (currentTime: number, duration: number) => void;
  setPigment: (hex: string) => void;
  refreshAndRetryPreview: (fetcher?: (id: number) => Promise<Track>) => Promise<boolean>;
  handleEnded: () => void;
  reset: () => void;
}

export function formatTime(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  status: 'idle',
  currentTrack: null,
  queue: [],
  queueIndex: -1,
  sourceLabel: 'Poptune',
  currentTime: 0,
  duration: 30,
  shuffle: false,
  repeat: 'off',
  pigment: '#FFD23F',
  hasRetriedPreview: false,
  isRefreshingPreview: false,
  pendingSeek: null,

  playTrack: (track, queue, sourceLabel = 'Poptune') => {
    const nextQueue = queue && queue.length > 0 ? queue : [track];
    const foundIndex = nextQueue.findIndex((t) => t.id === track.id);
    const resolvedQueue = foundIndex >= 0 ? nextQueue : [track, ...nextQueue];
    const resolvedIndex = foundIndex >= 0 ? foundIndex : 0;

    set({
      currentTrack: track,
      queue: resolvedQueue,
      queueIndex: resolvedIndex,
      sourceLabel,
      status: 'loading',
      currentTime: 0,
      duration: 30,
      hasRetriedPreview: false,
      isRefreshingPreview: false,
      pendingSeek: 0,
      pigment: getFallbackPigment(track.album.coverBig || String(track.id)),
    });
  },

  togglePlay: () => {
    const { status, currentTrack } = get();
    if (!currentTrack) return;
    if (status === 'playing' || status === 'loading') {
      set({ status: 'paused' });
    } else if (status === 'ended') {
      set({ status: 'playing', currentTime: 0, pendingSeek: 0 });
    } else {
      set({ status: 'playing' });
    }
  },

  next: () => {
    const { queue, queueIndex, shuffle, repeat } = get();
    if (queue.length === 0) return;

    let nextIndex = queueIndex + 1;
    if (shuffle && queue.length > 1) {
      const candidates = queue.map((_, idx) => idx).filter((idx) => idx !== queueIndex);
      nextIndex = candidates[Math.floor(Math.random() * candidates.length)];
    } else if (nextIndex >= queue.length) {
      if (repeat === 'all') {
        nextIndex = 0;
      } else {
        set({ status: 'ended' });
        return;
      }
    }

    const nextTrack = queue[nextIndex];
    set({
      currentTrack: nextTrack,
      queueIndex: nextIndex,
      status: 'loading',
      currentTime: 0,
      duration: 30,
      hasRetriedPreview: false,
      isRefreshingPreview: false,
      pendingSeek: 0,
      pigment: getFallbackPigment(nextTrack.album.coverBig || String(nextTrack.id)),
    });
  },

  prev: () => {
    const { queue, queueIndex, currentTime } = get();
    if (queue.length === 0) return;

    if (currentTime > 3 || queueIndex <= 0) {
      set({ currentTime: 0, pendingSeek: 0, status: 'playing' });
      return;
    }

    const prevIndex = queueIndex - 1;
    const prevTrack = queue[prevIndex];
    set({
      currentTrack: prevTrack,
      queueIndex: prevIndex,
      status: 'loading',
      currentTime: 0,
      duration: 30,
      hasRetriedPreview: false,
      isRefreshingPreview: false,
      pendingSeek: 0,
      pigment: getFallbackPigment(prevTrack.album.coverBig || String(prevTrack.id)),
    });
  },

  seek: (seconds) => {
    const { duration } = get();
    const clamped = Math.max(0, Math.min(seconds, duration || 30));
    set({ currentTime: clamped, pendingSeek: clamped });
  },

  consumePendingSeek: () => set({ pendingSeek: null }),

  toggleShuffle: () => set((state) => ({ shuffle: !state.shuffle })),

  cycleRepeat: () =>
    set((state) => ({
      repeat: state.repeat === 'off' ? 'all' : state.repeat === 'all' ? 'one' : 'off',
    })),

  playAtIndex: (index) => {
    const { queue } = get();
    if (index < 0 || index >= queue.length) return;
    const track = queue[index];
    set({
      currentTrack: track,
      queueIndex: index,
      status: 'loading',
      currentTime: 0,
      duration: 30,
      hasRetriedPreview: false,
      isRefreshingPreview: false,
      pendingSeek: 0,
      pigment: getFallbackPigment(track.album.coverBig || String(track.id)),
    });
  },

  setStatus: (status) => set({ status }),

  setProgress: (currentTime, duration) =>
    set({
      currentTime: Number.isFinite(currentTime) ? currentTime : 0,
      duration: Number.isFinite(duration) && duration > 0 ? duration : 30,
    }),

  setPigment: (pigment) => set({ pigment }),

  refreshAndRetryPreview: async (fetcher = getTrack) => {
    const { currentTrack, hasRetriedPreview, isRefreshingPreview } = get();
    if (!currentTrack || isRefreshingPreview) return false;

    if (hasRetriedPreview) {
      set({ status: 'idle' });
      useToastStore.getState().show({
        variant: 'danger',
        message: 'Lagu tidak bisa diputar',
      });
      return false;
    }

    const targetId = currentTrack.id;
    set({ hasRetriedPreview: true, isRefreshingPreview: true, status: 'error' });

    try {
      const fresh = await fetcher(targetId);
      // Guard against user skipping/switching track while refresh was in flight
      if (get().currentTrack?.id !== targetId) {
        return false;
      }

      if (!fresh.previewUrl) {
        set({ status: 'idle', isRefreshingPreview: false });
        useToastStore.getState().show({
          variant: 'danger',
          message: 'Lagu tidak bisa diputar',
        });
        return false;
      }

      const { currentTrack: latestTrack, queue, queueIndex } = get();
      if (!latestTrack || latestTrack.id !== targetId) {
        return false;
      }

      const updatedTrack: Track = { ...latestTrack, previewUrl: fresh.previewUrl };
      const updatedQueue = queue.map((item, idx) =>
        idx === queueIndex || item.id === targetId
          ? { ...item, previewUrl: fresh.previewUrl }
          : item,
      );

      set({
        currentTrack: updatedTrack,
        queue: updatedQueue,
        status: 'loading',
        isRefreshingPreview: false,
        currentTime: 0,
        pendingSeek: 0,
      });
      return true;
    } catch {
      if (get().currentTrack?.id !== targetId) {
        return false;
      }
      set({ status: 'idle', isRefreshingPreview: false });
      useToastStore.getState().show({
        variant: 'danger',
        message: 'Lagu tidak bisa diputar',
      });
      return false;
    }
  },

  handleEnded: () => {
    const { repeat, queueIndex, queue } = get();
    if (repeat === 'one') {
      set({ status: 'playing', currentTime: 0, pendingSeek: 0 });
      return;
    }
    if (queueIndex < queue.length - 1 || repeat === 'all') {
      get().next();
      return;
    }
    set({ status: 'ended' });
  },

  reset: () =>
    set({
      status: 'idle',
      currentTrack: null,
      queue: [],
      queueIndex: -1,
      sourceLabel: 'Poptune',
      currentTime: 0,
      duration: 30,
      shuffle: false,
      repeat: 'off',
      pigment: '#FFD23F',
      hasRetriedPreview: false,
      isRefreshingPreview: false,
      pendingSeek: null,
    }),
}));
