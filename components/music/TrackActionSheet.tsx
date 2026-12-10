'use client';

import { useRouter } from 'next/navigation';
import { Disc, Heart, ListPlus, ShareNetwork, User } from '@phosphor-icons/react';
import { Sheet } from '@/components/ui/Sheet';
import { useAuthStore } from '@/stores/auth';
import { useLibraryStore } from '@/stores/library';
import { useToastStore } from '@/stores/toast';
import { useUISheetsStore } from '@/stores/ui-sheets';

export function TrackActionSheet() {
  const router = useRouter();
  const track = useUISheetsStore((s) => s.actionTrack);
  const closeTrackActions = useUISheetsStore((s) => s.closeTrackActions);
  const openAddToPlaylist = useUISheetsStore((s) => s.openAddToPlaylist);

  const authStatus = useAuthStore((s) => s.status);
  const requestGuestNudge = useAuthStore((s) => s.requestGuestNudge);
  const likedTracks = useLibraryStore((s) => s.likedTracks);
  const toggleLike = useLibraryStore((s) => s.toggleLike);
  const showToast = useToastStore((s) => s.show);

  if (!track) return null;
  const isLiked = likedTracks.some((t) => t.id === track.id);

  const handleShare = async () => {
    const shareText = `${track.title} — ${track.artist.name} di Poptune`;
    const shareUrl =
      typeof window !== 'undefined' ? `${window.location.origin}/album/${track.album.id}` : '';
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: track.title, text: shareText, url: shareUrl });
      } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
        showToast({ variant: 'ok', message: 'Tautan lagu disalin' });
      }
    } catch {
      // Dismissed
    }
    closeTrackActions();
  };

  const actions = [
    {
      label: 'Tambah ke playlist',
      icon: <ListPlus size={22} weight="bold" aria-hidden="true" />,
      onClick: () => {
        if (authStatus !== 'authenticated') {
          closeTrackActions();
          requestGuestNudge();
          return;
        }
        openAddToPlaylist(track);
      },
    },
    {
      label: isLiked ? 'Hapus dari disukai' : 'Suka',
      icon: (
        <Heart
          size={22}
          weight={isLiked ? 'fill' : 'bold'}
          className={isLiked ? 'text-[var(--love)]' : undefined}
          aria-hidden="true"
        />
      ),
      onClick: () => {
        void toggleLike(track);
        closeTrackActions();
      },
    },
    {
      label: 'Lihat artis',
      icon: <User size={22} weight="bold" aria-hidden="true" />,
      onClick: () => {
        closeTrackActions();
        router.push(`/artist/${track.artist.id}`);
      },
    },
    {
      label: 'Lihat album',
      icon: <Disc size={22} weight="bold" aria-hidden="true" />,
      onClick: () => {
        closeTrackActions();
        router.push(`/album/${track.album.id}`);
      },
    },
    {
      label: 'Bagikan',
      icon: <ShareNetwork size={22} weight="bold" aria-hidden="true" />,
      onClick: () => void handleShare(),
    },
  ];

  return (
    <Sheet
      open={Boolean(track)}
      onOpenChange={(open) => {
        if (!open) closeTrackActions();
      }}
      title={track.title}
      description={track.artist.name}
    >
      <div className="flex flex-col gap-2">
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={action.onClick}
            className="nb-press flex min-h-[48px] w-full items-center gap-3.5 rounded-[12px] border-[2px] border-[var(--ink)] bg-[var(--paper)] px-4 py-2.5 text-left text-[15px] font-bold text-[var(--ink)] shadow-[var(--shadow-sm)] cursor-pointer"
          >
            {action.icon}
            <span>{action.label}</span>
          </button>
        ))}
      </div>
    </Sheet>
  );
}
