'use client';

import { create } from 'zustand';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';

const GUEST_KEY = 'poptune_guest_mode';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
}

export type AuthStatus = 'loading' | 'authenticated' | 'guest' | 'unauthenticated';

interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  guestNudgeOpen: boolean;
  hasShownGuestNudge: boolean;
  hydrate: () => Promise<void>;
  enterGuestMode: () => void;
  signInWithEmail: (email: string, password: string) => Promise<{ error?: string }>;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<{ error?: string }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  requestGuestNudge: () => void;
  dismissGuestNudge: () => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'loading',
  user: null,
  guestNudgeOpen: false,
  hasShownGuestNudge: false,

  hydrate: async () => {
    const client = createSupabaseBrowserClient();

    if (client) {
      try {
        const { data } = await client.auth.getUser();
        if (data.user) {
          const meta = data.user.user_metadata ?? {};
          const displayName =
            meta.full_name ||
            meta.name ||
            data.user.email?.split('@')[0] ||
            'Pendengar';
          set({
            status: 'authenticated',
            user: {
              id: data.user.id,
              email: data.user.email ?? '',
              displayName: String(displayName),
              avatarUrl: typeof meta.avatar_url === 'string' ? meta.avatar_url : undefined,
            },
          });
          return;
        }
      } catch {
        // Fall through to guest/unauthenticated check
      }
    }

    if (typeof window !== 'undefined' && window.localStorage.getItem(GUEST_KEY) === '1') {
      set({ status: 'guest', user: null });
      return;
    }

    set({ status: 'unauthenticated', user: null });
  },

  enterGuestMode: () => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(GUEST_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    }
    set({ status: 'guest', user: null });
  },

  signInWithEmail: async (email, password) => {
    if (!isSupabaseConfigured()) {
      return { error: 'Autentikasi belum dikonfigurasi. Gunakan "Coba tanpa akun" untuk lanjut.' };
    }
    const client = createSupabaseBrowserClient();
    if (!client) return { error: 'Autentikasi tidak tersedia saat ini.' };

    const { error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { error: 'Email atau kata sandi salah. Periksa kembali lalu coba lagi.' };
    }
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(GUEST_KEY);
    }
    await get().hydrate();
    return {};
  },

  signUpWithEmail: async (email, password, displayName) => {
    if (!isSupabaseConfigured()) {
      return { error: 'Autentikasi belum dikonfigurasi. Gunakan "Coba tanpa akun" untuk lanjut.' };
    }
    const client = createSupabaseBrowserClient();
    if (!client) return { error: 'Autentikasi tidak tersedia saat ini.' };

    const { error } = await client.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: displayName.trim() || email.split('@')[0],
        },
      },
    });
    if (error) {
      return { error: error.message || 'Gagal mendaftar. Coba lagi beberapa saat.' };
    }
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(GUEST_KEY);
    }
    await get().hydrate();
    return {};
  },

  signInWithGoogle: async () => {
    if (!isSupabaseConfigured()) {
      return { error: 'Login Google belum dikonfigurasi. Gunakan "Coba tanpa akun" untuk mencoba.' };
    }
    const client = createSupabaseBrowserClient();
    if (!client) return { error: 'Login Google tidak tersedia.' };

    const redirectTo =
      typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : undefined;

    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (error) {
      return { error: 'Gagal memulai login Google. Coba lagi.' };
    }
    return {};
  },

  signOut: async () => {
    const client = createSupabaseBrowserClient();
    if (client) {
      await client.auth.signOut().catch(() => {});
    }
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(GUEST_KEY);
    }
    set({ status: 'unauthenticated', user: null, guestNudgeOpen: false, hasShownGuestNudge: false });
  },

  requestGuestNudge: () => {
    const { status, hasShownGuestNudge } = get();
    if (status === 'guest' && !hasShownGuestNudge) {
      set({ guestNudgeOpen: true, hasShownGuestNudge: true });
    }
  },

  dismissGuestNudge: () => set({ guestNudgeOpen: false }),

  reset: () =>
    set({
      status: 'loading',
      user: null,
      guestNudgeOpen: false,
      hasShownGuestNudge: false,
    }),
}));
