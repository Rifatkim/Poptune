'use client';

import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle, Info, WarningCircle } from '@phosphor-icons/react';
import { useToastStore, type ToastVariant } from '@/stores/toast';
import { cn } from '@/lib/cn';

const VARIANT_STYLES: Record<ToastVariant, { bg: string; text: string }> = {
  ok: { bg: 'bg-[var(--ok)]', text: 'text-[#121212]' },
  info: { bg: 'bg-[var(--card)]', text: 'text-[var(--ink)]' },
  danger: { bg: 'bg-[var(--danger)]', text: 'text-[#121212]' },
};

function VariantIcon({ variant }: { variant: ToastVariant }) {
  if (variant === 'ok') return <CheckCircle size={20} weight="fill" aria-hidden="true" />;
  if (variant === 'danger') return <WarningCircle size={20} weight="fill" aria-hidden="true" />;
  return <Info size={20} weight="fill" aria-hidden="true" />;
}

export function ToastViewport() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute inset-x-0 top-[calc(12px+env(safe-area-inset-top,0px))] z-50 flex flex-col gap-2 px-4"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const style = VARIANT_STYLES[toast.variant];
          return (
            <motion.div
              key={toast.id}
              role="status"
              initial={{ opacity: 0, y: -16, rotate: -1 }}
              animate={{ opacity: 1, y: 0, rotate: -0.6 }}
              exit={{ opacity: 0, y: -12, rotate: 0 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className={cn(
                'pointer-events-auto flex items-center justify-between gap-3 rounded-[12px] border-[2.5px] border-[var(--ink)] px-3.5 py-2.5 shadow-[var(--shadow-md)]',
                style.bg,
                style.text,
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="shrink-0">
                  <VariantIcon variant={toast.variant} />
                </span>
                <p className="text-[14px] font-bold leading-snug">{toast.message}</p>
              </div>
              {toast.action && (
                <button
                  type="button"
                  onClick={() => {
                    toast.action?.onClick();
                    dismiss(toast.id);
                  }}
                  className="nb-press min-h-[44px] min-w-[44px] shrink-0 rounded-[8px] border-[2px] border-[#121212] bg-[#FFF4E2] px-3.5 py-1.5 text-[13px] font-extrabold text-[#121212] cursor-pointer"
                >
                  {toast.action.label}
                </button>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
