'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Books, House, MagnifyingGlass, User } from '@phosphor-icons/react';
import { useAuthStore } from '@/stores/auth';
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
  const avatarUrl = useAuthStore((s) => s.user?.avatarUrl);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const effectivePath = pendingHref ?? pathname;

  return (
    <nav
      aria-label="Navigasi utama"
      className="pointer-events-auto w-full shrink-0 rounded-full border-[2.5px] border-[var(--ink)] bg-[var(--card)] px-2 py-1 shadow-[var(--shadow-md)]"
    >
      <div className="grid grid-cols-4 gap-1">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const active =
            href === '/'
              ? effectivePath === '/'
              : effectivePath === href || effectivePath.startsWith(`${href}/`);
          const isProfileWithAvatar = href === '/profile' && Boolean(avatarUrl);
          return (
            <Link
              key={href}
              href={href}
              prefetch={true}
              onPointerDown={() => {
                if (pathname !== href) setPendingHref(href);
              }}
              aria-current={active ? 'page' : undefined}
              className="nb-press flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-full text-[var(--ink)]"
            >
              <span
                className={cn(
                  'flex h-[28px] w-[48px] items-center justify-center rounded-full border-[2px] transition-colors',
                  active
                    ? 'border-[var(--ink)] bg-[var(--now)] text-[#121212] shadow-[2px_2px_0_var(--ink)]'
                    : 'border-transparent bg-transparent text-[var(--ink)]',
                )}
              >
                {isProfileWithAvatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt=""
                    aria-hidden="true"
                    className="h-[22px] w-[22px] rounded-full border-[1.5px] border-[var(--ink)] object-cover"
                  />
                ) : (
                  <Icon size={19} weight={active ? 'fill' : 'bold'} aria-hidden="true" />
                )}
              </span>
              <span className="text-[10px] font-extrabold leading-none tracking-tight">
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
