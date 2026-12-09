import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, act } from '@testing-library/react';
import { AudioController } from '@/components/music/AudioController';
import { usePlayerStore } from '@/stores/player';
import { useToastStore } from '@/stores/toast';
import * as deezer from '@/lib/deezer';
import type { Track } from '@/types/music';

const savedTrackA: Track = {
  id: 8001,
  title: 'Lagu Tersimpan A',
  duration: 190,
  previewUrl: '',
  artist: { id: 1, name: 'Hindia', picture: '/cover-placeholder.svg' },
  album: { id: 10, title: 'Album A', cover: '/cover-placeholder.svg', coverBig: '/cover-placeholder.svg' },
};

const savedTrackB: Track = {
  id: 8002,
  title: 'Lagu Tersimpan B',
  duration: 200,
  previewUrl: 'https://cdnt-preview.dzcdn.net/8002.mp3',
  artist: { id: 2, name: 'Tulus', picture: '/cover-placeholder.svg' },
  album: { id: 20, title: 'Album B', cover: '/cover-placeholder.svg', coverBig: '/cover-placeholder.svg' },
};

describe('AudioController empty-preview recovery and race safety (Review Critical #1)', () => {
  beforeEach(() => {
    usePlayerStore.getState().reset();
    useToastStore.getState().clearAll();
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches getTrack exactly once with zero error toasts when playing a saved track with empty previewUrl', async () => {
    let resolveTrack!: (t: Track) => void;
    const getTrackSpy = vi.spyOn(deezer, 'getTrack').mockImplementation(
      () =>
        new Promise<Track>((resolve) => {
          resolveTrack = resolve;
        }),
    );

    render(<AudioController onTrackStarted={() => {}} />);

    act(() => {
      usePlayerStore.getState().playTrack(savedTrackA, [savedTrackA], 'Liked Songs');
    });

    // While fetch is still in flight, getTrack must only be invoked once and NO error toast may fire
    expect(getTrackSpy).toHaveBeenCalledTimes(1);
    expect(getTrackSpy).toHaveBeenCalledWith(8001);
    expect(useToastStore.getState().toasts).toHaveLength(0);

    await act(async () => {
      resolveTrack({ ...savedTrackA, previewUrl: 'https://cdnt-preview.dzcdn.net/fresh-8001.mp3' });
      await Promise.resolve();
    });

    expect(getTrackSpy).toHaveBeenCalledTimes(1);
    expect(useToastStore.getState().toasts).toHaveLength(0);
    expect(usePlayerStore.getState().currentTrack?.previewUrl).toBe(
      'https://cdnt-preview.dzcdn.net/fresh-8001.mp3',
    );
  });

  it('emits exactly one error toast when preview stays empty and does not re-toast on parent re-renders', async () => {
    const getTrackSpy = vi
      .spyOn(deezer, 'getTrack')
      .mockResolvedValue({ ...savedTrackA, previewUrl: '' });

    const { rerender } = render(<AudioController onTrackStarted={() => {}} />);

    await act(async () => {
      usePlayerStore.getState().playTrack(savedTrackA, [savedTrackA], 'Playlist');
      await Promise.resolve();
    });

    expect(getTrackSpy).toHaveBeenCalledTimes(1);
    expect(usePlayerStore.getState().status).toBe('idle');
    expect(useToastStore.getState().toasts).toHaveLength(1);
    expect(useToastStore.getState().toasts[0]?.message).toBe('Lagu tidak bisa diputar');

    // Re-rendering with a brand-new inline callback must NOT re-trigger retry or duplicate toasts
    rerender(<AudioController onTrackStarted={() => {}} />);
    await act(async () => {
      await Promise.resolve();
    });

    expect(getTrackSpy).toHaveBeenCalledTimes(1);
    expect(useToastStore.getState().toasts).toHaveLength(1);
  });

  it('ignores stale getTrack resolution if user skipped to another track mid-fetch', async () => {
    let resolveTrackA!: (t: Track) => void;
    vi.spyOn(deezer, 'getTrack').mockImplementation(
      () =>
        new Promise<Track>((resolve) => {
          resolveTrackA = resolve;
        }),
    );

    render(<AudioController />);

    act(() => {
      usePlayerStore.getState().playTrack(savedTrackA, [savedTrackA, savedTrackB], 'Liked Songs');
    });

    // User immediately skips to track B before track A fetch resolves
    act(() => {
      usePlayerStore.getState().playTrack(savedTrackB, [savedTrackA, savedTrackB], 'Liked Songs');
    });

    await act(async () => {
      resolveTrackA({ ...savedTrackA, previewUrl: 'https://cdnt-preview.dzcdn.net/late-8001.mp3' });
      await Promise.resolve();
    });

    expect(usePlayerStore.getState().currentTrack?.id).toBe(8002);
  });
});
