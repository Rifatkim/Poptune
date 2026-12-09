'use client';

import { ArrowClockwise, WarningCircle } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export interface ErrorCardProps {
  title?: string;
  message?: string;
  onRetry: () => void;
}

export function ErrorCard({
  title = 'Gagal memuat data',
  message = 'Periksa koneksi internetmu lalu coba muat ulang.',
  onRetry,
}: ErrorCardProps) {
  return (
    <Card shadow="md" className="flex flex-col items-center p-6 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border-[2.5px] border-[var(--ink)] bg-[var(--danger)] text-[#121212]">
        <WarningCircle size={26} weight="fill" aria-hidden="true" />
      </div>
      <h3 className="font-[family-name:var(--font-display)] text-[20px] font-bold">{title}</h3>
      <p className="mt-1 text-[14px] text-[var(--ink-muted)]">{message}</p>
      <Button variant="primary" onClick={onRetry} className="mt-4">
        <ArrowClockwise size={18} weight="bold" aria-hidden="true" />
        Coba lagi
      </Button>
    </Card>
  );
}
