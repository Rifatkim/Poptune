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
  needsOnboarding: boolean;
  guestNudgeOpen: boolean;
  hasShownGuestNudge: boolean;
  hydrate: () => Promise<void>;
  enterGuestMode: () => void;
  signInWithEmail: (email: string, password: string) => Promise<{ error?: string }>;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<{ error?: string }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  completeOnboarding: (displayName: string) => Promise<{ error?: string }>;
  updateAvatar: (file: File) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  requestGuestNudge: () => void;
  dismissGuestNudge: () => void;
  reset: () => void;
}

function isFirstTimeGoogleUser(sessionUser: {
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
}): boolean {
  const provider = sessionUser.app_metadata?.provider;
  const providers = Array.isArray(sessionUser.app_metadata?.providers)
    ? (sessionUser.app_metadata?.providers as unknown[])
    : [];
  const isGoogle = provider === 'google' || providers.includes('google');
  return isGoogle && sessionUser.user_metadata?.poptune_onboarded !== true;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'loading',
  user: null,
  needsOnboarding: false,
  guestNudgeOpen: false,
  hasShownGuestNudge: false,

  hydrate: async () => {
    const client = createSupabaseBrowserClient();

    if (client) {
      try {
        // Fast local read first (<2ms): avoids blocking initial render on HTTPS round-trip when no session exists
        const { data: sessionData } = await client.auth.getSession();
        const sessionUser = sessionData?.session?.user ?? null;

        if (sessionUser) {
          const meta = sessionUser.user_metadata ?? {};
          const displayName =
            meta.full_name ||
            meta.name ||
            sessionUser.email?.split('@')[0] ||
            'Pendengar';
          set({
            status: 'authenticated',
            needsOnboarding: isFirstTimeGoogleUser(sessionUser),
            user: {
              id: sessionUser.id,
              email: sessionUser.email ?? '',
              displayName: String(displayName),
              avatarUrl: typeof meta.avatar_url === 'string' ? meta.avatar_url : undefined,
            },
          });

          // Revalidate token asynchronously in background without blocking UI transitions
          void client.auth.getUser().then(({ data, error }) => {
            if (error || !data.user) {
              const isGuest =
                typeof window !== 'undefined' && window.localStorage.getItem(GUEST_KEY) === '1';
              set({
                status: isGuest ? 'guest' : 'unauthenticated',
                user: null,
                needsOnboarding: false,
              });
            }
          }).catch(() => {});
          return;
        }
      } catch {
        // Fall through to guest/unauthenticated check
      }
    }

    if (typeof window !== 'undefined' && window.localStorage.getItem(GUEST_KEY) === '1') {
      set({ status: 'guest', user: null, needsOnboarding: false });
      return;
    }

    set({ status: 'unauthenticated', user: null, needsOnboarding: false });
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
          poptune_onboarded: true,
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

  completeOnboarding: async (displayName) => {
    const trimmed = displayName.trim();
    if (!trimmed) {
      return { error: 'Nama tampilan wajib diisi.' };
    }
    if (trimmed.length > 50) {
      return { error: 'Nama tampilan maksimal 50 karakter.' };
    }

    const client = createSupabaseBrowserClient();
    const currentUser = get().user;
    if (!client || !currentUser) {
      return { error: 'Sesi login tidak ditemukan. Silakan masuk ulang.' };
    }

    const { error } = await client.auth.updateUser({
      data: {
        full_name: trimmed,
        poptune_onboarded: true,
      },
    });
    if (error) {
      return { error: 'Gagal menyimpan nama tampilan. Coba lagi.' };
    }

    // Best-effort sync to public.profiles so database display_name matches auth metadata
    await client
      .from('profiles')
      .update({ display_name: trimmed })
      .eq('id', currentUser.id)
      .then(() => {}, () => {});

    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(GUEST_KEY);
    }
    set({
      needsOnboarding: false,
      user: { ...currentUser, displayName: trimmed },
    });
    return {};
  },

  updateAvatar: async (file) => {
    if (!file.type.startsWith('image/')) {
      return { error: 'Pilih file gambar (JPG, PNG, atau WebP).' };
    }
    if (file.size > 5 * 1024 * 1024) {
      return { error: 'Ukuran gambar maksimal 5 MB.' };
    }

    const client = createSupabaseBrowserClient();
    const currentUser = get().user;
    if (!client || !currentUser) {
      return { error: 'Silakan masuk terlebih dahulu untuk mengubah foto profil.' };
    }

    let uploadBlob: Blob = file;
    let ext = 'webp';
    try {
      const compressed = await compressAvatarImage(file);
      if (compressed) {
        uploadBlob = compressed;
        ext = compressed.type === 'image/jpeg' ? 'jpg' : 'webp';
      }
    } catch {
      // Fallback to original file if canvas compression is unavailable
    }

    const path = `${currentUser.id}/avatar.${ext}`;
    const { error: uploadError } = await client.storage.from('avatars').upload(path, uploadBlob, {
      upsert: true,
      contentType: uploadBlob.type || 'image/webp',
    });
    if (uploadError) {
      return { error: 'Gagal mengunggah foto profil. Pastikan bucket avatars sudah aktif.' };
    }

    const { data: urlData } = client.storage.from('avatars').getPublicUrl(path);
    const avatarUrl = `${urlData.publicUrl}?v=${Date.now()}`;

    const { error: authError } = await client.auth.updateUser({
      data: { avatar_url: avatarUrl },
    });
    if (authError) {
      return { error: 'Gagal menyimpan foto profil ke akun.' };
    }

    await client
      .from('profiles')
      .update({ avatar_url: avatarUrl })
      .eq('id', currentUser.id)
      .then(() => {}, () => {});

    set({ user: { ...currentUser, avatarUrl } });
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
    set({
      status: 'unauthenticated',
      user: null,
      needsOnboarding: false,
      guestNudgeOpen: false,
      hasShownGuestNudge: false,
    });
  },

  requestGuestNudge: () => {
    const { status } = get();
    if (status !== 'authenticated') {
      set({ guestNudgeOpen: true, hasShownGuestNudge: true });
    }
  },

  dismissGuestNudge: () => set({ guestNudgeOpen: false }),

  reset: () =>
    set({
      status: 'loading',
      user: null,
      needsOnboarding: false,
      guestNudgeOpen: false,
      hasShownGuestNudge: false,
    }),
}));

async function compressAvatarImage(file: File): Promise<Blob | null> {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return null;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('invalid image'));
      el.src = objectUrl;
    });

    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const minSide = Math.min(img.width, img.height);
    const sx = (img.width - minSide) / 2;
    const sy = (img.height - minSide) / 2;
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

    const webpBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', 0.84),
    );
    if (webpBlob) return webpBlob;

    return await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.85),
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
