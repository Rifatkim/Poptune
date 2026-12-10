'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkle } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useAuthStore } from '@/stores/auth';

export default function OnboardingPage() {
  const router = useRouter();
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const needsOnboarding = useAuthStore((s) => s.needsOnboarding);
  const hydrate = useAuthStore((s) => s.hydrate);
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);

  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [nameError, setNameError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (status === 'loading') {
      void hydrate();
    }
  }, [status, hydrate]);

  useEffect(() => {
    if (user?.displayName && !displayName) {
      setDisplayName(user.displayName);
    }
  }, [user?.displayName, displayName]);

  useEffect(() => {
    if (status === 'unauthenticated' || status === 'guest') {
      router.replace('/welcome');
    } else if (status === 'authenticated' && !needsOnboarding) {
      router.replace('/');
    }
  }, [status, needsOnboarding, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setNameError('');

    const trimmed = displayName.trim();
    if (!trimmed) {
      setNameError('Nama tampilan wajib diisi.');
      return;
    }
    if (trimmed.length > 50) {
      setNameError('Nama tampilan maksimal 50 karakter.');
      return;
    }

    setSubmitting(true);
    const result = await completeOnboarding(trimmed);
    setSubmitting(false);

    if (result.error) {
      setNameError(result.error);
      return;
    }

    router.replace('/');
  };

  return (
    <main className="flex min-h-full flex-col justify-between px-[20px] pt-[calc(28px+env(safe-area-inset-top,0px))] pb-[calc(28px+env(safe-area-inset-bottom,0px))]">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border-[2px] border-[var(--ink)] bg-[var(--now)] px-3 py-1 text-[12px] font-bold text-[#121212] shadow-[var(--shadow-sm)]">
          <Sparkle size={14} weight="fill" aria-hidden="true" />
          <span>LANGKAH TERAKHIR</span>
        </div>

        <h1 className="mt-4 font-[family-name:var(--font-display)] text-[32px] font-extrabold leading-[1.08] tracking-[-0.02em]">
          Pilih nama tampilanmu
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-muted)]">
          Nama ini akan tampil di profil dan koleksimu. Hanya ditanyakan sekali saat pertama kali
          mendaftar dengan Google.
        </p>

        <Card shadow="sm" className="mt-6 bg-[var(--card)] p-4">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <Input
              label="Nama tampilan"
              type="text"
              autoComplete="name"
              enterKeyHint="done"
              placeholder="Contoh: Rifat"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              error={nameError}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              shadow="lg"
              disabled={submitting}
              className="mt-1 w-full"
            >
              {submitting ? 'Menyimpan...' : 'Simpan & mulai dengar'}
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
