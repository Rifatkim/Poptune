'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CaretDown, DotsThree, Heart, Queue, ShareNetwork } from '@phosphor-icons/react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Slider } from '@/components/ui/Slider';
import { MarqueeText } from '@/components/music/MarqueeText';
import { PlayerControls } from '@/components/music/PlayerControls';
import { QueueSheet } from '@/components/music/QueueSheet';
import { formatTime, usePlayerStore } from '@/stores/player';
import { useLibraryStore } from '@/stores/library';
import { useUISheetsStore } from '@/stores/ui-sheets';
import { useToastStore } from '@/stores/toast';
import { usePreferencesStore } from '@/stores/preferences';
import { cn } from '@/lib/cn';

export default function NowPlayingPage() {
  const router = useRouter();
  const [queueOpen, setQueueOpen] = useState(false);

  const currentTrack = usePlayerStore((s) => s.currentTrack);
  const sourceLabel = usePlayerStore((s) => s.sourceLabel);
  const currentTime = usePlayerStore((s) => s.currentTime);
  const duration = usePlayerStore((s) => s.duration);
  const pigment = usePlayerStore((s) => s.pigment);
  const seek = usePlayerStore((s) => s.seek);

  const likedTracks = useLibraryStore((s) => s.likedTracks);
  const toggleLike = useLibraryStore((s) => s.toggleLike);
  const openTrackActions = useUISheetsStore((s) => s.openTrackActions);
  const showToast = useToastStore((s) => s.show);
  const theme = usePreferencesStore((s) => s.theme);

  if (!currentTrack) {
    return (
      <div className="flex min-h-full flex-col justify-center px-5 py-8">
        <EmptyState
          title="Belum ada lagu diputar"
          description="Pilih lagu dari Home atau Pencarian untuk menikmati layar Now Playing."
          actionLabel="Kembali ke Home"
          onAction={() => router.push('/')}
        />
      </div>
    );
  }

  const isLiked = likedTracks.some((t) => t.id === currentTrack.id);
  const bgStyle =
    theme === 'dark'
      ? { background: `linear-gradient(180deg, ${pigment}44 0%, var(--paper) 62%)` }
      : { background: `linear-gradient(180deg, ${pigment} 0%, var(--paper) 68%)` };

  const handleShare = async () => {
    const shareText = `${currentTrack.title} — ${currentTrack.artist.name} di Poptune`;
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/album/${currentTrack.album.id}`
        : '';

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: currentTrack.title, text: shareText, url: shareUrl });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
        showToast({ variant: 'ok', message: 'Tautan lagu disalin' });
      }
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <div
      data-testid="now-playing-screen"
      style={bgStyle}
      className="flex h-full flex-col justify-between overflow-y-auto px-[20px] pt-[calc(14px+env(safe-area-inset-top,0px))] pb-[calc(20px+env(safe-area-inset-bottom,0px))]"
    >
      {/* Top header */}
      <header className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Tutup layar sekarang diputar"
          className="nb-press flex h-[44px] w-[44px] items-center justify-center rounded-full border-[2px] border-[var(--ink)] bg-[var(--card)] text-[var(--ink)] shadow-[var(--shadow-sm)] cursor-pointer"
        >
          <CaretDown size={22} weight="bold" aria-hidden="true" />
        </button>

        <div className="min-w-0 text-center">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[var(--ink)]">
            DARI
          </p>
          <p className="truncate text-[13px] font-extrabold uppercase tracking-wide text-[var(--ink)]">
            {sourceLabel}
          </p>
        </div>

        <button
          type="button"
          onClick={() => openTrackActions(currentTrack)}
          aria-label="Opsi lagu"
          className="nb-press flex h-[44px] w-[44px] items-center justify-center rounded-full border-[2px] border-[var(--ink)] bg-[var(--card)] text-[var(--ink)] shadow-[var(--shadow-sm)] cursor-pointer"
        >
          <DotsThree size={24} weight="bold" aria-hidden="true" />
        </button>
      </header>

      {/* Large album cover */}
      <div className="my-5 flex justify-center">
        <div className="relative aspect-square w-full max-w-[308px] overflow-hidden rounded-[14px] border-[3px] border-[var(--ink)] bg-[var(--card)] shadow-[var(--shadow-lg)]">
          <Image
            src={currentTrack.album.coverBig}
            alt={`Cover album ${currentTrack.album.title}`}
            fill
            priority
            sizes="(max-width: 430px) 84vw, 310px"
            className="object-cover"
          />
          <span className="absolute right-2.5 bottom-2.5 rounded-full border-[2px] border-[var(--ink)] bg-[var(--paper)] px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[11px] font-bold text-[var(--ink)]">
            PREVIEW 30s
          </span>
        </div>
      </div>

      {/* Track info + like + scrubber + controls */}
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <MarqueeText
              text={currentTrack.title}
              className="font-[family-name:var(--font-display)] text-[28px] font-extrabold leading-tight tracking-[-0.02em]"
            />
            <Link
              href={`/artist/${currentTrack.artist.id}`}
              className="mt-1 inline-block text-[15px] font-semibold text-[var(--ink-muted)] underline-offset-4 hover:underline"
            >
              {currentTrack.artist.name}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => void toggleLike(currentTrack)}
            aria-label={isLiked ? 'Hapus dari disukai' : 'Sukai lagu'}
            aria-pressed={isLiked}
            className={cn(
              'nb-press flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full border-[2.5px] border-[var(--ink)] shadow-[var(--shadow-sm)] cursor-pointer',
              isLiked ? 'bg-[var(--love)] text-[#121212]' : 'bg-[var(--card)] text-[var(--ink)]',
            )}
          >
            <Heart size={24} weight={isLiked ? 'fill' : 'bold'} aria-hidden="true" />
          </button>
        </div>

        {/* Scrubber */}
        <div>
          <Slider
            value={[currentTime]}
            max={duration || 30}
            step={0.5}
            aria-label="Posisi pemutaran lagu"
            onValueChange={([val]) => seek(val)}
          />
          <div className="mt-0.5 flex justify-between font-[family-name:var(--font-mono)] text-[12px] font-bold tabular-nums text-[var(--ink-muted)]">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration || 30)}</span>
          </div>
        </div>

        <PlayerControls />

        {/* Secondary labeled actions */}
        <div className="mt-1 flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => setQueueOpen(true)}
            className="nb-press inline-flex min-h-[44px] items-center gap-2 rounded-[12px] border-[2px] border-[var(--ink)] bg-[var(--card)] px-3.5 text-[14px] font-bold text-[var(--ink)] shadow-[var(--shadow-sm)] cursor-pointer"
          >
            <Queue size={18} weight="bold" aria-hidden="true" />
            <span>Antrean</span>
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="nb-press inline-flex min-h-[44px] items-center gap-2 rounded-[12px] border-[2px] border-[var(--ink)] bg-[var(--card)] px-3.5 text-[14px] font-bold text-[var(--ink)] shadow-[var(--shadow-sm)] cursor-pointer"
          >
            <ShareNetwork size={18} weight="bold" aria-hidden="true" />
            <span>Bagikan</span>
          </button>
        </div>
      </div>

      <QueueSheet open={queueOpen} onOpenChange={setQueueOpen} />
    </div>
  );
}
