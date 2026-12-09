'use client';

import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark';

const THEME_KEY = 'poptune_theme';
const REDUCED_MOTION_KEY = 'poptune_reduced_motion';

interface PreferencesState {
  theme: ThemeMode;
  reducedMotion: boolean;
  hydrated: boolean;
  setTheme: (theme: ThemeMode) => void;
  setReducedMotion: (reducedMotion: boolean) => void;
  hydrate: () => void;
}

export const usePreferencesStore = create<PreferencesState>((set) => ({
  theme: 'light',
  reducedMotion: false,
  hydrated: false,

  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(THEME_KEY, theme);
      } catch {
        // Ignore storage quota / private mode errors
      }
    }
    set({ theme });
  },

  setReducedMotion: (reducedMotion) => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(REDUCED_MOTION_KEY, reducedMotion ? '1' : '0');
      } catch {
        // Ignore storage quota / private mode errors
      }
    }
    set({ reducedMotion });
  },

  hydrate: () => {
    if (typeof window === 'undefined') return;
    let theme: ThemeMode = 'light';
    let reducedMotion = false;
    try {
      const savedTheme = window.localStorage.getItem(THEME_KEY);
      if (savedTheme === 'dark' || savedTheme === 'light') {
        theme = savedTheme;
      }
      const savedMotion = window.localStorage.getItem(REDUCED_MOTION_KEY);
      if (savedMotion === '1') {
        reducedMotion = true;
      } else if (savedMotion === null && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        reducedMotion = true;
      }
    } catch {
      // Fall back to defaults
    }
    set({ theme, reducedMotion, hydrated: true });
  },
}));
