'use client';

import { useRouter } from 'next/navigation';
import { Moon, SignIn, SignOut, Sparkle, User } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuthStore } from '@/stores/auth';
import { useLibraryStore } from '@/stores/library';
import { usePreferencesStore } from '@/stores/preferences';
import { cn } from '@/lib/cn';

function BrutalSwitch({
  checked,
  label,
  description,
  onToggle,
}: {
  checked: boolean;
  label: string;
  description: string;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div>
        <p className="text-[15px] font-bold">{label}</p>
        <p className="text-[13px] text-[var(--ink-muted)]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onToggle}
        className={cn(
          'nb-press relative flex h-[34px] w-[58px] shrink-0 items-center rounded-full border-[2.5px] border-[var(--ink)] p-0.5 transition-colors cursor-pointer',
          checked ? 'bg-[var(--now)]' : 'bg-[var(--paper)]',
        )}
      >
        <span
          className={cn(
            'block h-[24px] w-[24px] rounded-full border-[2px] border-[#121212] transition-transform duration-150',
            checked ? 'translate-x-[22px] bg-[#121212]' : 'translate-x-0 bg-[var(--ink)]',
          )}
        />
      </button>
    </div>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);

  const likedCount = useLibraryStore((s) => s.likedTracks.length);
  const playlistCount = useLibraryStore((s) => s.playlists.length);

  const theme = usePreferencesStore((s) => s.theme);
  const reducedMotion = usePreferencesStore((s) => s.reducedMotion);
  const setTheme = usePreferencesStore((s) => s.setTheme);
  const setReducedMotion = usePreferencesStore((s) => s.setReducedMotion);

  return (
    <main className="flex flex-col gap-6 px-[20px] pt-[calc(20px+env(safe-area-inset-top,0px))] pb-8">
      <header>
        <p className="font-[family-name:var(--font-mono)] text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
          PROFIL & PENGATURAN
        </p>
        <h1 className="mt-0.5 font-[family-name:var(--font-display)] text-[32px] font-extrabold leading-tight tracking-[-0.02em]">
          Akunmu
        </h1>
      </header>

      {/* User / Guest Card */}
      <Card shadow="md" className="p-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-full border-[2.5px] border-[var(--ink)] bg-[var(--now)] text-[#121212]">
            <User size={28} weight="bold" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-[family-name:var(--font-display)] text-[20px] font-extrabold">
              {status === 'authenticated' && user ? user.displayName : 'Mode Tamu'}
            </h2>
            <p className="truncate text-[13px] font-medium text-[var(--ink-muted)]">
              {status === 'authenticated' && user
                ? user.email
                : 'Data tersimpan lokal di browser ini'}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-[10px] border-[2px] border-[var(--ink)] bg-[var(--paper)] px-3 py-2.5">
            <p className="font-[family-name:var(--font-mono)] text-[18px] font-bold tabular-nums">
              {likedCount}
            </p>
            <p className="text-[12px] font-bold text-[var(--ink-muted)]">Lagu disukai</p>
          </div>
          <div className="rounded-[10px] border-[2px] border-[var(--ink)] bg-[var(--paper)] px-3 py-2.5">
            <p className="font-[family-name:var(--font-mono)] text-[18px] font-bold tabular-nums">
              {playlistCount}
            </p>
            <p className="text-[12px] font-bold text-[var(--ink-muted)]">Playlist</p>
          </div>
        </div>

        <div className="mt-4">
          {status === 'authenticated' ? (
            <Button
              variant="destructive"
              onClick={async () => {
                await signOut();
                router.replace('/welcome');
              }}
              className="w-full"
            >
              <SignOut size={18} weight="bold" aria-hidden="true" />
              <span>Keluar akun</span>
            </Button>
          ) : (
            <Button
              variant="primary"
              shadow="lg"
              onClick={() => router.push('/login')}
              className="w-full"
            >
              <SignIn size={18} weight="bold" aria-hidden="true" />
              <span>Masuk untuk sinkronisasi</span>
            </Button>
          )}
        </div>
      </Card>

      {/* Display & Accessibility Preferences */}
      <Card shadow="sm" className="divide-y-[2px] divide-[var(--ink)]/15 p-4">
        <div className="flex items-center gap-2 pb-3">
          <Moon size={20} weight="bold" aria-hidden="true" />
          <h2 className="font-[family-name:var(--font-display)] text-[18px] font-bold">
            Tampilan & kenyamanan
          </h2>
        </div>

        <BrutalSwitch
          checked={theme === 'dark'}
          label="Tema gelap"
          description="Latar gelap pekat dengan teks krem kontras tinggi"
          onToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        />

        <BrutalSwitch
          checked={reducedMotion}
          label="Kurangi animasi"
          description="Hentikan teks berjalan, equalizer, dan gerak ekstra"
          onToggle={() => setReducedMotion(!reducedMotion)}
        />
      </Card>

      {/* Brand info */}
      <Card shadow="sm" className="bg-[var(--now)]/25 p-4">
        <div className="flex items-center gap-2">
          <Sparkle size={18} weight="fill" aria-hidden="true" />
          <p className="font-[family-name:var(--font-display)] text-[16px] font-extrabold">
            Poptune — Turn it up. Make it pop.
          </p>
        </div>
        <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-muted)]">
          Neo-brutalism yang disiplin: setiap warna, garis, dan gerak membawa fungsi. Cuplikan audio 30 detik didukung oleh Deezer Public API.
        </p>
      </Card>
    </main>
  );
}
