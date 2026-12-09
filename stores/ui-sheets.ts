'use client';

import { create } from 'zustand';
import type { Track } from '@/types/music';

interface UISheetsState {
  actionTrack: Track | null;
  addToPlaylistTrack: Track | null;
  openTrackActions: (track: Track) => void;
  closeTrackActions: () => void;
  openAddToPlaylist: (track: Track) => void;
  closeAddToPlaylist: () => void;
}

export const useUISheetsStore = create<UISheetsState>((set) => ({
  actionTrack: null,
  addToPlaylistTrack: null,
  openTrackActions: (track) => set({ actionTrack: track }),
  closeTrackActions: () => set({ actionTrack: null }),
  openAddToPlaylist: (track) => set({ actionTrack: null, addToPlaylistTrack: track }),
  closeAddToPlaylist: () => set({ addToPlaylistTrack: null }),
}));
