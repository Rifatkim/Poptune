import type { ReactNode } from 'react';
import { ToastViewport } from '@/components/ui/ToastViewport';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex flex-1 flex-col overflow-y-auto bg-[var(--paper)]">
      <ToastViewport />
      {children}
    </div>
  );
}
