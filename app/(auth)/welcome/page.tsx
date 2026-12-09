'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { EnvelopeSimple, GoogleLogo, MusicNotesSimple } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/auth';
import { useToastStore } from '@/stores/toast';

export default function WelcomePage() {
  const router = useRouter();
  const [googleBusy, setGoogleBusy] = useState(false);
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle);
  const enterGuestMode = useAuthStore((s) => s.enterGuestMode);
  const showToast = useToastStore((s) => s.show);

  const handleGoogle = async () => {
    setGoogleBusy(true);
    const { error } = await signInWithGoogle();
    setGoogleBusy(false);
    if (error) {
      showToast({ variant: 'info', message: error });
    }
  };

  const handleGuest = () => {
    enterGuestMode();
    router.replace('/');
  };

  return (
    <main className="flex min-h-full flex-col justify-between px-[20px] pt-[calc(24px+env(safe-area-inset-top,0px))] pb-[calc(28px+env(safe-area-inset-bottom,0px))]">
      {/* Pop-art tilted poster collage */}
      <section aria-hidden="true" className="relative mx-auto mt-2 h-[228px] w-full max-w-[340px]">
        <div className="absolute top-3 left-1 h-[156px] w-[148px] -rotate-[6deg] rounded-[14px] border-[2.5px] border-[var(--ink)] bg-[var(--love)] p-3 shadow-[var(--shadow-md)]">
          <div className="flex h-full flex-col justify-between">
            <span className="inline-block w-fit rounded-full border-[2px] border-[var(--ink)] bg-[var(--paper)] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-bold text-[#121212]">
              #FF5C8A
            </span>
            <svg viewBox="0 0 80 80" className="h-16 w-16 self-end">
              <circle cx="40" cy="40" r="34" fill="#121212" />
              <circle cx="40" cy="40" r="14" fill="#FFD23F" stroke="#FFF4E2" strokeWidth="3" />
              <circle cx="40" cy="40" r="4" fill="#121212" />
            </svg>
          </div>
        </div>

        <div className="absolute top-0 right-2 h-[152px] w-[148px] rotate-[5deg] rounded-[14px] border-[2.5px] border-[var(--ink)] bg-[#7CE0C3] p-3 shadow-[var(--shadow-md)]">
          <div className="flex h-full flex-col justify-between text-[#121212]">
            <span className="inline-block w-fit rounded-full border-[2px] border-[var(--ink)] bg-[var(--paper)] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-bold">
              #7CE0C3
            </span>
            <div className="flex items-end gap-1.5 self-end pb-1">
              <span className="h-6 w-2.5 rounded-[2px] border-[1.5px] border-[#121212] bg-[#121212]" />
              <span className="h-11 w-2.5 rounded-[2px] border-[1.5px] border-[#121212] bg-[#FFD23F]" />
              <span className="h-8 w-2.5 rounded-[2px] border-[1.5px] border-[#121212] bg-[#121212]" />
              <span className="h-14 w-2.5 rounded-[2px] border-[1.5px] border-[#121212] bg-[#FF5C8A]" />
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-1/2 flex h-[124px] w-[190px] -translate-x-1/2 -rotate-[1.5deg] flex-col justify-between rounded-[14px] border-[3px] border-[var(--ink)] bg-[var(--now)] p-3.5 text-[#121212] shadow-[var(--shadow-lg)]">
          <div className="flex items-center justify-between">
            <span className="font-[family-name:var(--font-mono)] text-[11px] font-bold uppercase">
              NOW SPINNING
            </span>
            <MusicNotesSimple size={20} weight="fill" />
          </div>
          <div>
            <p className="font-[family-name:var(--font-display)] text-[18px] font-extrabold leading-tight">
              Setiap lagu punya warna
            </p>
            <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[11px] font-bold">
              POP ART × MUSIC
            </p>
          </div>
        </div>
      </section>

      {/* Brand headline */}
      <section className="mt-6">
        <div className="inline-flex items-center gap-2 rounded-full border-[2px] border-[var(--ink)] bg-[var(--card)] px-3 py-1 text-[12px] font-bold shadow-[var(--shadow-sm)]">
          <span className="inline-block h-2.5 w-2.5 rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--now)]" />
          <span>MOBILE MUSIC PLAYER</span>
        </div>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-[44px] font-extrabold leading-[1.02] tracking-[-0.03em]">
          Poptune
        </h1>
        <p className="mt-2 text-[17px] font-semibold text-[var(--ink-muted)]">
          Turn it up. Make it pop.
        </p>
      </section>

      {/* Auth actions */}
      <section className="mt-8 flex flex-col gap-3">
        <Button
          variant="primary"
          size="lg"
          shadow="lg"
          disabled={googleBusy}
          onClick={() => void handleGoogle()}
          className="w-full"
        >
          <GoogleLogo size={20} weight="bold" aria-hidden="true" />
          <span>{googleBusy ? 'Menghubungkan...' : 'Lanjut dengan Google'}</span>
        </Button>

        <Link
          href="/login"
          className="nb-press inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[12px] border-[2.5px] border-[var(--ink)] bg-[var(--card)] px-5 py-3 text-[16px] font-bold text-[var(--ink)] shadow-[var(--shadow-sm)]"
        >
          <EnvelopeSimple size={20} weight="bold" aria-hidden="true" />
          <span>Masuk dengan email</span>
        </Link>

        <button
          type="button"
          onClick={handleGuest}
          className="mt-1 min-h-[44px] w-full text-center text-[15px] font-bold text-[var(--action)] underline decoration-2 underline-offset-4 cursor-pointer"
        >
          Coba tanpa akun
        </button>
      </section>
    </main>
  );
}
