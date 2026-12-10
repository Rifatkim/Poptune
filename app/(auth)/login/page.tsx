'use client';

import { Suspense, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, GoogleLogo, Info } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { useAuthStore } from '@/stores/auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackError = searchParams.get('error');

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState(
    callbackError ? 'Autentikasi gagal atau dibatalkan. Silakan coba lagi.' : '',
  );
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const signInWithEmail = useAuthStore((s) => s.signInWithEmail);
  const signUpWithEmail = useAuthStore((s) => s.signUpWithEmail);
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle);
  const enterGuestMode = useAuthStore((s) => s.enterGuestMode);

  const handleGoogle = async () => {
    setFormError('');
    setGoogleBusy(true);
    const result = await signInWithGoogle();
    setGoogleBusy(false);
    if (result.error) {
      setFormError(result.error);
    }
  };

  const supabaseReady = isSupabaseConfigured();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setEmailError('');
    setPasswordError('');
    setFormError('');

    let valid = true;
    if (!EMAIL_RE.test(email.trim())) {
      setEmailError('Format email tidak valid. Contoh: nama@email.com');
      valid = false;
    }
    if (password.length < 6) {
      setPasswordError('Kata sandi minimal 6 karakter.');
      valid = false;
    }
    if (!valid) return;

    setSubmitting(true);
    const result =
      mode === 'signin'
        ? await signInWithEmail(email, password)
        : await signUpWithEmail(email, password, displayName);
    setSubmitting(false);

    if (result.error) {
      setFormError(result.error);
      return;
    }

    router.replace('/');
  };

  return (
    <main className="flex min-h-full flex-col px-[20px] pt-[calc(18px+env(safe-area-inset-top,0px))] pb-[calc(28px+env(safe-area-inset-bottom,0px))]">
      <div className="flex items-center gap-3">
        <Link
          href="/welcome"
          aria-label="Kembali ke halaman awal"
          className="nb-press flex h-[44px] w-[44px] items-center justify-center rounded-full border-[2px] border-[var(--ink)] bg-[var(--card)] text-[var(--ink)] shadow-[var(--shadow-sm)]"
        >
          <ArrowLeft size={20} weight="bold" aria-hidden="true" />
        </Link>
        <h1 className="font-[family-name:var(--font-display)] text-[28px] font-extrabold tracking-[-0.02em]">
          {mode === 'signin' ? 'Masuk ke Poptune' : 'Buat akun Poptune'}
        </h1>
      </div>

      <div className="mt-5 flex gap-2">
        <Chip active={mode === 'signin'} onClick={() => setMode('signin')}>
          Masuk
        </Chip>
        <Chip active={mode === 'signup'} onClick={() => setMode('signup')}>
          Daftar
        </Chip>
      </div>

      {!supabaseReady && (
        <Card shadow="sm" className="mt-5 bg-[var(--now)]/35 p-4">
          <div className="flex items-start gap-2.5">
            <Info size={20} weight="fill" className="mt-0.5 shrink-0" aria-hidden="true" />
            <div className="text-[13px] leading-relaxed">
              <p className="font-bold">Supabase belum dihubungkan di env lokal.</p>
              <p className="mt-0.5 text-[var(--ink-muted)]">
                Kamu tetap bisa langsung mencoba seluruh fitur Poptune lewat Mode Tamu.
              </p>
              <button
                type="button"
                onClick={() => {
                  enterGuestMode();
                  router.replace('/');
                }}
                className="mt-1 inline-flex min-h-[44px] items-center font-bold text-[var(--action)] underline decoration-2 underline-offset-4 cursor-pointer"
              >
                Coba tanpa akun — Mode Tamu →
              </button>
            </div>
          </div>
        </Card>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
        {mode === 'signup' && (
          <Input
            label="Nama tampilan"
            type="text"
            autoComplete="name"
            enterKeyHint="next"
            placeholder="Contoh: Rifat"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        )}

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          enterKeyHint="next"
          placeholder="nama@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={emailError}
        />

        <Input
          label="Kata sandi"
          type="password"
          autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
          enterKeyHint="done"
          placeholder="Minimal 6 karakter"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={passwordError}
        />

        {formError && (
          <div
            role="alert"
            className="rounded-[12px] border-[2px] border-[var(--ink)] bg-[var(--danger)] px-3.5 py-2.5 text-[13px] font-extrabold text-[#121212] shadow-[var(--shadow-sm)]"
          >
            {formError}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          shadow="lg"
          disabled={submitting || googleBusy}
          className="mt-2 w-full"
        >
          {submitting
            ? 'Memproses...'
            : mode === 'signin'
              ? 'Masuk sekarang'
              : 'Daftar sekarang'}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-[2px] flex-1 bg-[var(--ink)]/20" />
        <span className="text-[12px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
          atau
        </span>
        <div className="h-[2px] flex-1 bg-[var(--ink)]/20" />
      </div>

      <Button
        type="button"
        variant="secondary"
        size="lg"
        shadow="sm"
        disabled={submitting || googleBusy}
        onClick={() => void handleGoogle()}
        className="w-full"
      >
        <GoogleLogo size={20} weight="bold" aria-hidden="true" />
        <span>{googleBusy ? 'Menghubungkan...' : 'Lanjut dengan Google'}</span>
      </Button>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginFormInner />
    </Suspense>
  );
}
