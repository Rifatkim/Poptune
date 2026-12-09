'use client';

import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/cn';

export interface AlbumCardProps {
  title: string;
  subtitle: string;
  imageUrl: string;
  href: string;
  tiltIndex?: number;
}

export function AlbumCard({ title, subtitle, imageUrl, href, tiltIndex = 0 }: AlbumCardProps) {
  const tiltClass = tiltIndex % 2 === 0 ? '-rotate-[1.5deg]' : 'rotate-[1.5deg]';

  return (
    <Link
      href={href}
      className={cn(
        'nb-press group flex flex-col rounded-[12px] border-[2.5px] border-[var(--ink)] bg-[var(--card)] p-2.5 shadow-[var(--shadow-sm)] active:rotate-0',
        tiltClass,
      )}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-[8px] border-[2px] border-[var(--ink)] bg-[var(--paper)]">
        <Image
          src={imageUrl}
          alt={`Cover ${title}`}
          fill
          sizes="(max-width: 430px) 44vw, 180px"
          className="object-cover"
        />
      </div>
      <h3 className="mt-2.5 line-clamp-1 font-[family-name:var(--font-display)] text-[15px] font-bold leading-snug text-[var(--ink)]">
        {title}
      </h3>
      <p className="mt-0.5 line-clamp-1 text-[13px] font-medium text-[var(--ink-muted)]">
        {subtitle}
      </p>
    </Link>
  );
}
