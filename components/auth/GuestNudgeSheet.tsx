'use client';

import { useRouter } from 'next/navigation';
import { Sparkle } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { useAuthStore } from '@/stores/auth';

export function GuestNudgeSheet() {
  const router = useRouter();
  const open = useAuthStore((s) => s.guestNudgeOpen);
  const dismiss = useAuthStore((s) => s.dismissGuestNudge);

  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) dismiss();
      }}
      title="Masuk untuk menyimpan selamanya"
      description="Kamu sedang memakai Mode Tamu. Lagu yang disukai dan playlist hanya tersimpan di browser ini."
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3 rounded-[12px] border-[2px] border-[var(--ink)] bg-[var(--now)]/35 p-3.5">
          <Sparkle size={22} weight="fill" className="shrink-0" aria-hidden="true" />
          <p className="text-[13px] font-semibold leading-snug">
            Masuk dengan akun agar koleksimu tetap aman dan bisa dibuka dari HP lain.
          </p>
        </div>

        <Button
          variant="primary"
          size="lg"
          onClick={() => {
            dismiss();
            router.push('/login');
          }}
          className="w-full"
        >
          Masuk / Daftar
        </Button>

        <Button variant="secondary" size="md" onClick={dismiss} className="w-full">
          Lewati
        </Button>
      </div>
    </Sheet>
  );
}
