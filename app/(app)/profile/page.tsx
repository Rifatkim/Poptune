'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Camera, CaretRight, Moon, SignIn, SignOut, SpinnerGap, User } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { useAuthStore } from '@/stores/auth';
import { useLibraryStore } from '@/stores/library';
import { usePreferencesStore } from '@/stores/preferences';
import { useToastStore } from '@/stores/toast';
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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [artistsModalOpen, setArtistsModalOpen] = useState(false);

  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const updateAvatar = useAuthStore((s) => s.updateAvatar);
  const requestGuestNudge = useAuthStore((s) => s.requestGuestNudge);
  const showToast = useToastStore((s) => s.show);

  const likedCount = useLibraryStore((s) => s.likedTracks.length);
  const playlistCount = useLibraryStore((s) => s.playlists.length);
  const followedArtists = useLibraryStore((s) => s.followedArtists);

  const theme = usePreferencesStore((s) => s.theme);
  const reducedMotion = usePreferencesStore((s) => s.reducedMotion);
  const setTheme = usePreferencesStore((s) => s.setTheme);
  const setReducedMotion = usePreferencesStore((s) => s.setReducedMotion);

  const handleAvatarTrigger = () => {
    if (status !== 'authenticated') {
      requestGuestNudge();
      return;
    }
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingAvatar(true);
    const { error } = await updateAvatar(file);
    setUploadingAvatar(false);

    if (error) {
      showToast({ variant: 'danger', message: error });
    } else {
      showToast({ variant: 'ok', message: 'Foto profil diperbarui' });
    }
  };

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
          <div className="relative shrink-0">
            <div className="flex h-[64px] w-[64px] items-center justify-center overflow-hidden rounded-full border-[2.5px] border-[var(--ink)] bg-[var(--now)] text-[#121212]">
              {status === 'authenticated' && user?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatarUrl}
                  alt={`Foto profil ${user.displayName}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User size={28} weight="bold" aria-hidden="true" />
              )}
            </div>
            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={handleAvatarTrigger}
              aria-label="Ubah foto profil"
              className="nb-press absolute -right-1 -bottom-1 flex h-[32px] w-[32px] items-center justify-center rounded-full border-[2px] border-[var(--ink)] bg-[var(--card)] text-[var(--ink)] shadow-[2px_2px_0_var(--ink)] cursor-pointer disabled:opacity-60"
            >
              {uploadingAvatar ? (
                <SpinnerGap size={15} weight="bold" className="animate-spin" aria-hidden="true" />
              ) : (
                <Camera size={15} weight="bold" aria-hidden="true" />
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => void handleAvatarChange(e)}
              className="hidden"
            />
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

        {/* Followed artists summary box (3 newest preview + floating popup) */}
        <div className="mt-2.5 rounded-[10px] border-[2px] border-[var(--ink)] bg-[var(--paper)] p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-extrabold">
              Artis diikuti{' '}
              <span className="font-[family-name:var(--font-mono)] text-[var(--ink-muted)]">
                ({followedArtists.length})
              </span>
            </p>
            <button
              type="button"
              onClick={() => setArtistsModalOpen(true)}
              className="inline-flex min-h-[32px] items-center text-[12px] font-bold text-[var(--action)] underline-offset-4 hover:underline cursor-pointer"
            >
              Lihat selengkapnya
            </button>
          </div>

          {followedArtists.length === 0 ? (
            <p className="mt-2 text-[12px] font-medium text-[var(--ink-muted)]">
              Belum ada artis yang diikuti.
            </p>
          ) : (
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {followedArtists.slice(0, 3).map((artist) => (
                <Link
                  key={artist.id}
                  href={`/artist/${artist.id}`}
                  className="nb-press flex flex-col items-center gap-1.5 rounded-[8px] border-[1.5px] border-[var(--ink)] bg-[var(--card)] p-2 text-center shadow-[2px_2px_0_var(--ink)]"
                >
                  <div className="h-[44px] w-[44px] overflow-hidden rounded-full border-[2px] border-[var(--ink)] bg-[var(--paper)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={artist.picture}
                      alt={`Foto artis ${artist.name}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="w-full truncate text-[11px] font-bold">{artist.name}</p>
                </Link>
              ))}
            </div>
          )}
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

      <Dialog
        open={artistsModalOpen}
        onOpenChange={setArtistsModalOpen}
        title="Artis yang diikuti"
        description={`${followedArtists.length} artis diikuti`}
      >
        {followedArtists.length === 0 ? (
          <p className="py-4 text-center text-[14px] font-medium text-[var(--ink-muted)]">
            Belum ada artis yang kamu ikuti. Buka halaman artis lalu tekan Ikuti.
          </p>
        ) : (
          <div className="flex max-h-[52dvh] flex-col gap-2 overflow-y-auto pr-1">
            {followedArtists.map((artist) => (
              <Link
                key={artist.id}
                href={`/artist/${artist.id}`}
                onClick={() => setArtistsModalOpen(false)}
                className="nb-press flex min-h-[56px] items-center gap-3 rounded-[12px] border-[2px] border-[var(--ink)] bg-[var(--paper)] px-3 py-2 shadow-[var(--shadow-sm)]"
              >
                <div className="h-[40px] w-[40px] shrink-0 overflow-hidden rounded-full border-[2px] border-[var(--ink)] bg-[var(--card)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={artist.picture}
                    alt={`Foto artis ${artist.name}`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="min-w-0 flex-1 truncate font-[family-name:var(--font-display)] text-[15px] font-bold">
                  {artist.name}
                </p>
                <CaretRight size={18} weight="bold" className="shrink-0" aria-hidden="true" />
              </Link>
            ))}
          </div>
        )}
      </Dialog>
    </main>
  );
}
