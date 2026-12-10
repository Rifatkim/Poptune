'use client';

import { useRouter } from 'next/navigation';
import { LockKey } from '@phosphor-icons/react';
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
      title="Masuk dulu untuk fitur ini"
      className="max-h-[38dvh]"
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2.5 rounded-[12px] border-[2px] border-[var(--ink)] bg-[var(--now)]/35 px-3 py-2.5">
          <LockKey size={20} weight="fill" className="shrink-0" aria-hidden="true" />
          <p className="text-[13px] font-semibold leading-snug">
            Kamu harus masuk atau daftar akun dulu kalau mau menyukai lagu dan membuat playlist.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            onClick={dismiss}
            className="flex-1"
          >
            Nanti saja
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              dismiss();
              router.push('/login');
            }}
            className="flex-1"
          >
            Masuk / Daftar
          </Button>
        </div>
      </div>
    </Sheet>
  );
}
