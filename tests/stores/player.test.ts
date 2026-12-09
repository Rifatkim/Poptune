import { describe, it, expect, vi, beforeEach } from 'vitest';
import { usePlayerStore } from '@/stores/player';
import { useToastStore } from '@/stores/toast';
import type { Track } from '@/types/music';

const trackA: Track = {
  id: 1001,
  title: 'Rumah Ke Rumah',
  duration: 210,
  previewUrl: 'https://cdnt-preview.dzcdn.net/1001.mp3',
  artist: { id: 1, name: 'Hindia', picture: '/cover-placeholder.svg' },
  album: { id: 10, title: 'Menari Dengan Bayangan', cover: '/cover-placeholder.svg', coverBig: '/cover-placeholder.svg' },
};

const trackB: Track = {
  id: 1002,
  title: 'Secukupnya',
  duration: 205,
  previewUrl: 'https://cdnt-preview.dzcdn.net/1002.mp3',
  artist: { id: 1, name: 'Hindia', picture: '/cover-placeholder.svg' },
  album: { id: 10, title: 'Menari Dengan Bayangan', cover: '/cover-placeholder.svg', coverBig: '/cover-placeholder.svg' },
};

describe('Global audio player store state machine', () => {
  beforeEach(() => {
    usePlayerStore.getState().reset();
    useToastStore.getState().clearAll();
  });

  it('transitions playTrack -> playing -> paused -> playing cleanly', () => {
    usePlayerStore.getState().playTrack(trackA, [trackA, trackB], 'Pencarian');
    expect(usePlayerStore.getState().status).toBe('loading');
    expect(usePlayerStore.getState().currentTrack?.id).toBe(1001);
    expect(usePlayerStore.getState().queueIndex).toBe(0);
    expect(usePlayerStore.getState().sourceLabel).toBe('Pencarian');

    usePlayerStore.getState().setStatus('playing');
    usePlayerStore.getState().togglePlay();
    expect(usePlayerStore.getState().status).toBe('paused');

    usePlayerStore.getState().togglePlay();
    expect(usePlayerStore.getState().status).toBe('playing');
  });

  it('handles ended transitions for repeat off, one, and all', () => {
    usePlayerStore.getState().playTrack(trackA, [trackA, trackB], 'Home');
    usePlayerStore.getState().setStatus('playing');

    // repeat: off, advances to trackB
    usePlayerStore.getState().handleEnded();
    expect(usePlayerStore.getState().currentTrack?.id).toBe(1002);
    expect(usePlayerStore.getState().status).toBe('loading');

    // repeat: off, last track ends
    usePlayerStore.getState().setStatus('playing');
    usePlayerStore.getState().handleEnded();
    expect(usePlayerStore.getState().status).toBe('ended');

    // play from ended restarts from 0
    usePlayerStore.getState().togglePlay();
    expect(usePlayerStore.getState().status).toBe('playing');
    expect(usePlayerStore.getState().pendingSeek).toBe(0);

    // repeat: one replays current track
    usePlayerStore.getState().cycleRepeat(); // all
    usePlayerStore.getState().cycleRepeat(); // one
    expect(usePlayerStore.getState().repeat).toBe('one');
    usePlayerStore.getState().handleEnded();
    expect(usePlayerStore.getState().currentTrack?.id).toBe(1002);
    expect(usePlayerStore.getState().pendingSeek).toBe(0);

    // repeat: all wraps to index 0
    usePlayerStore.getState().cycleRepeat(); // off
    usePlayerStore.getState().cycleRepeat(); // all
    expect(usePlayerStore.getState().repeat).toBe('all');
    usePlayerStore.getState().handleEnded();
    expect(usePlayerStore.getState().currentTrack?.id).toBe(1001);
    expect(usePlayerStore.getState().queueIndex).toBe(0);
  });

  it('refreshes expired or empty preview URL at most once before idling with error toast (Review Focus #1)', async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ...trackA,
      previewUrl: 'https://cdnt-preview.dzcdn.net/fresh-1001.mp3',
    });

    usePlayerStore.getState().playTrack({ ...trackA, previewUrl: '' }, [trackA], 'Liked');

    // First retry succeeds and updates previewUrl
    const first = await usePlayerStore.getState().refreshAndRetryPreview(fetcher);
    expect(first).toBe(true);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledWith(1001);
    expect(usePlayerStore.getState().currentTrack?.previewUrl).toBe('https://cdnt-preview.dzcdn.net/fresh-1001.mp3');
    expect(usePlayerStore.getState().hasRetriedPreview).toBe(true);
    expect(usePlayerStore.getState().status).toBe('loading');

    // Second failure must NOT fetch again; transitions to idle + error toast
    const second = await usePlayerStore.getState().refreshAndRetryPreview(fetcher);
    expect(second).toBe(false);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(usePlayerStore.getState().status).toBe('idle');
    expect(useToastStore.getState().toasts.at(-1)?.message).toBe('Lagu tidak bisa diputar');
  });

  it('idles immediately when refreshed track still has empty preview URL', async () => {
    const emptyFetcher = vi.fn().mockResolvedValue({ ...trackA, previewUrl: '' });
    usePlayerStore.getState().playTrack({ ...trackA, previewUrl: '' }, [trackA], 'Liked');

    const ok = await usePlayerStore.getState().refreshAndRetryPreview(emptyFetcher);
    expect(ok).toBe(false);
    expect(usePlayerStore.getState().status).toBe('idle');
    expect(useToastStore.getState().toasts.at(-1)?.message).toBe('Lagu tidak bisa diputar');
  });
});
