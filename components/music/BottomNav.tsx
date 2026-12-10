'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Books, House, MagnifyingGlass, User } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';

const NAV_ITEMS = [
  { href: '/', label: 'Home', Icon: House },
  { href: '/search', label: 'Cari', Icon: MagnifyingGlass },
  { href: '/library', label: 'Library', Icon: Books },
  { href: '/profile', label: 'Profil', Icon: User },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const effectivePath = pendingHref ?? pathname;

  return (
    <nav
      aria-label="Navigasi utama"
      className="z-30 w-full shrink-0 border-t-[2.5px] border-[var(--ink)] bg-[var(--card)] pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className="grid grid-cols-4 px-2 py-1.5">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const active =
            href === '/'
              ? effectivePath === '/'
              : effectivePath === href || effectivePath.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              prefetch={true}
              onPointerDown={() => {
                if (pathname !== href) setPendingHref(href);
              }}
              aria-current={active ? 'page' : undefined}
              className="nb-press flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-[10px] text-[var(--ink)]"
            >
              <span
                className={cn(
                  'flex h-[30px] w-[52px] items-center justify-center rounded-full border-[2px] transition-colors',
                  active
                    ? 'border-[var(--ink)] bg-[var(--now)] text-[#121212] shadow-[2px_2px_0_var(--ink)]'
                    : 'border-transparent bg-transparent text-[var(--ink)]',
                )}
              >
                <Icon size={20} weight={active ? 'fill' : 'bold'} aria-hidden="true" />
              </span>
              <span className="text-[11px] font-extrabold leading-none tracking-tight">
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
