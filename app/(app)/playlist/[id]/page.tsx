'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, MusicNotes, PencilSimple, Play, Trash } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { PlaylistFormDialog } from '@/components/music/PlaylistFormDialog';
import { TrackRow } from '@/components/music/TrackRow';
import { useLibraryStore } from '@/stores/library';
import { usePlayerStore } from '@/stores/player';
import { usePreferencesStore } from '@/stores/preferences';
import { toTrack } from '@/types/music';

export default function PlaylistDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const playlists = useLibraryStore((s) => s.playlists);
  const hydrated = useLibraryStore((s) => s.hydrated);
  const renamePlaylist = useLibraryStore((s) => s.renamePlaylist);
  const removeTrackFromPlaylist = useLibraryStore((s) => s.removeTrackFromPlaylist);
  const deletePlaylistWithUndo = useLibraryStore((s) => s.deletePlaylistWithUndo);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const theme = usePreferencesStore((s) => s.theme);

  if (!hydrated) {
    return (
      <main className="flex flex-col gap-4 px-[20px] pt-8">
        <Skeleton className="h-[160px] w-full" />
        <Skeleton className="h-[64px] w-full" />
        <Skeleton className="h-[64px] w-full" />
      </main>
    );
  }

  const playlist = playlists.find((p) => p.id === params.id);

  if (!playlist) {
    return (
      <main className="flex min-h-full flex-col justify-center px-[20px] py-8">
        <EmptyState
          title="Playlist tidak ditemukan"
          description="Playlist ini mungkin sudah dihapus atau belum tersinkronisasi."
          actionLabel="Kembali ke Library"
          onAction={() => router.push('/library')}
        />
      </main>
    );
  }

  const tracks = playlist.tracks.map(toTrack);
  const headerBg =
    theme === 'dark'
      ? { background: `linear-gradient(180deg, ${playlist.pigment}44 0%, var(--paper) 100%)` }
      : { background: `linear-gradient(180deg, ${playlist.pigment} 0%, var(--paper) 100%)` };

  return (
    <main className="flex flex-col pb-8">
      <header
        style={headerBg}
        className="flex flex-col gap-4 px-[20px] pt-[calc(18px+env(safe-area-inset-top,0px))] pb-6"
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Kembali"
            className="nb-press flex h-[44px] w-[44px] items-center justify-center rounded-full border-[2px] border-[var(--ink)] bg-[var(--card)] text-[var(--ink)] shadow-[var(--shadow-sm)] cursor-pointer"
          >
            <ArrowLeft size={20} weight="bold" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              onClick={() => setEditOpen(true)}
              aria-label="Edit playlist"
              className="px-3"
            >
              <PencilSimple size={18} weight="bold" aria-hidden="true" />
              <span>Edit</span>
            </Button>
            <Button
              variant="destructive"
              onClick={() => setDeleteOpen(true)}
              aria-label="Hapus playlist"
              className="px-3"
            >
              <Trash size={18} weight="bold" aria-hidden="true" />
              <span>Hapus</span>
            </Button>
          </div>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <div
              style={{ backgroundColor: playlist.pigment }}
              className="flex h-[84px] w-[84px] shrink-0 items-center justify-center rounded-[12px] border-[2.5px] border-[var(--ink)] text-[#121212] shadow-[var(--shadow-md)]"
            >
              <MusicNotes size={36} weight="fill" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-[family-name:var(--font-mono)] text-[11px] font-bold uppercase tracking-wider text-[var(--ink)]">
                PLAYLIST
              </p>
              <h1 className="mt-0.5 truncate font-[family-name:var(--font-display)] text-[26px] font-extrabold leading-tight tracking-[-0.02em]">
                {playlist.name}
              </h1>
              <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[12px] font-bold tabular-nums text-[var(--ink)]">
                {tracks.length} lagu
              </p>
            </div>
          </div>

          {tracks.length > 0 && (
            <Button
              variant="primary"
              size="play"
              aria-label={`Putar playlist ${playlist.name}`}
              onClick={() => playTrack(tracks[0], tracks, playlist.name)}
              className="shrink-0"
            >
              <Play size={28} weight="fill" className="translate-x-[2px]" aria-hidden="true" />
            </Button>
          )}
        </div>
      </header>

      <section className="px-[20px] pt-2">
        {tracks.length === 0 ? (
          <EmptyState
            title="Playlist masih kosong"
            description="Cari lagu lalu tekan ikon ⋯ untuk menambahkannya ke playlist ini."
            actionLabel="Cari lagu"
            onAction={() => router.push('/search')}
          />
        ) : (
          <div className="flex flex-col gap-1">
            {tracks.map((track) => (
              <TrackRow
                key={track.id}
                track={track}
                queue={tracks}
                sourceLabel={playlist.name}
                onRemoveFromPlaylist={() => void removeTrackFromPlaylist(playlist.id, track.id)}
              />
            ))}
          </div>
        )}
      </section>

      <PlaylistFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        initialName={playlist.name}
        initialPigment={playlist.pigment}
        onSubmit={(name, pigment) => renamePlaylist(playlist.id, name, pigment)}
      />

      <Dialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Hapus "${playlist.name}"?`}
        description="Playlist akan hilang dari koleksimu. Kamu punya 5 detik untuk membatalkan lewat tombol Urungkan."
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
            Batal
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              setDeleteOpen(false);
              deletePlaylistWithUndo(playlist.id, () => router.replace('/library'));
            }}
          >
            Hapus
          </Button>
        </div>
      </Dialog>
    </main>
  );
}
