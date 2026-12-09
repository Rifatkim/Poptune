'use client';

import { useEffect, useRef } from 'react';
import { extractPigment } from '@/lib/pigment';
import { usePlayerStore } from '@/stores/player';
import type { Track } from '@/types/music';

export function AudioController({ onTrackStarted }: { onTrackStarted?: (track: Track) => void }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastRecordedTrackId = useRef<number | null>(null);
  const onTrackStartedRef = useRef(onTrackStarted);

  useEffect(() => {
    onTrackStartedRef.current = onTrackStarted;
  }, [onTrackStarted]);

  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const status = usePlayerStore((s) => s.status);
  const pendingSeek = usePlayerStore((s) => s.pendingSeek);
  const setStatus = usePlayerStore((s) => s.setStatus);
  const setProgress = usePlayerStore((s) => s.setProgress);
  const setPigment = usePlayerStore((s) => s.setPigment);
  const consumePendingSeek = usePlayerStore((s) => s.consumePendingSeek);
  const refreshAndRetryPreview = usePlayerStore((s) => s.refreshAndRetryPreview);
  const handleEnded = usePlayerStore((s) => s.handleEnded);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const seek = usePlayerStore((s) => s.seek);

  const trackId = currentTrack?.id ?? null;
  const trackPreviewUrl = currentTrack?.previewUrl ?? '';
  const trackCover = currentTrack?.album.coverBig || currentTrack?.album.cover || '';

  // Extract pigment whenever active track changes
  useEffect(() => {
    if (!trackId || !trackCover) return;
    let cancelled = false;
    extractPigment(trackCover).then((hex) => {
      if (!cancelled) setPigment(hex);
    });
    return () => {
      cancelled = true;
    };
  }, [trackId, trackCover, setPigment]);

  // Load new track or refresh empty preview URL (runs strictly on track/preview change, not status/callback churn)
  useEffect(() => {
    const audio = audioRef.current;
    const state = usePlayerStore.getState();
    const active = state.currentTrack;
    if (!audio || !active) return;

    if (!active.previewUrl) {
      if (state.status === 'loading' && !state.isRefreshingPreview && !state.hasRetriedPreview) {
        void refreshAndRetryPreview();
      }
      return;
    }

    if (audio.src !== active.previewUrl) {
      audio.src = active.previewUrl;
      audio.load();
    }

    if (state.status === 'loading' || state.status === 'playing') {
      const targetId = active.id;
      audio
        .play()
        .then(() => {
          const latest = usePlayerStore.getState();
          if (latest.currentTrack?.id !== targetId) return;
          if (latest.status === 'paused' || latest.status === 'idle') {
            audio.pause();
            return;
          }
          setStatus('playing');
          if (lastRecordedTrackId.current !== targetId) {
            lastRecordedTrackId.current = targetId;
            onTrackStartedRef.current?.(latest.currentTrack);
          }
        })
        .catch(() => {
          const latest = usePlayerStore.getState();
          if (latest.currentTrack?.id === targetId && latest.status === 'loading') {
            setStatus('paused');
          }
        });
    }
  }, [trackId, trackPreviewUrl, refreshAndRetryPreview, setStatus]);

  // Sync play/pause transitions
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack?.previewUrl) return;

    if (status === 'paused' && !audio.paused) {
      audio.pause();
    } else if (status === 'playing' && audio.paused) {
      audio.play().catch(() => setStatus('paused'));
    } else if (status === 'idle') {
      audio.pause();
    }
  }, [status, currentTrack?.previewUrl, setStatus]);

  // Apply explicit seek requests
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || pendingSeek === null) return;
    try {
      audio.currentTime = pendingSeek;
    } catch {
      // Ignore seek before metadata loaded
    }
    consumePendingSeek();
  }, [pendingSeek, consumePendingSeek]);

  // Media Session API (native lock screen / notification controls)
  useEffect(() => {
    if (!currentTrack || typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist.name,
        album: currentTrack.album.title,
        artwork: [
          { src: currentTrack.album.cover, sizes: '250x250', type: 'image/jpeg' },
          { src: currentTrack.album.coverBig, sizes: '500x500', type: 'image/jpeg' },
        ],
      });
      navigator.mediaSession.playbackState = status === 'playing' ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => {
        if (usePlayerStore.getState().status !== 'playing') togglePlay();
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        if (usePlayerStore.getState().status === 'playing') togglePlay();
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => prev());
      navigator.mediaSession.setActionHandler('nexttrack', () => next());
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (typeof details.seekTime === 'number') seek(details.seekTime);
      });
    } catch {
      // MediaSession unsupported in headless browsers
    }
  }, [currentTrack, status, togglePlay, prev, next, seek]);

  return (
    <audio
      ref={audioRef}
      preload="metadata"
      onPlaying={() => setStatus('playing')}
      onLoadedMetadata={(e) => {
        const el = e.currentTarget;
        setProgress(el.currentTime, el.duration || 30);
      }}
      onTimeUpdate={(e) => {
        const el = e.currentTarget;
        setProgress(el.currentTime, el.duration || 30);
      }}
      onEnded={() => handleEnded()}
      onError={() => {
        if (usePlayerStore.getState().currentTrack) {
          void refreshAndRetryPreview();
        }
      }}
    />
  );
}
