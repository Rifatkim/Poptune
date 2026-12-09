'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { PlaylistFormDialog } from '@/components/music/PlaylistFormDialog';
import { useLibraryStore } from '@/stores/library';
import { useUISheetsStore } from '@/stores/ui-sheets';

export function AddToPlaylistSheet() {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);

  const track = useUISheetsStore((s) => s.addToPlaylistTrack);
  const closeAddToPlaylist = useUISheetsStore((s) => s.closeAddToPlaylist);

  const playlists = useLibraryStore((s) => s.playlists);
  const addTrackToPlaylist = useLibraryStore((s) => s.addTrackToPlaylist);
  const createPlaylist = useLibraryStore((s) => s.createPlaylist);

  if (!track) return null;

  return (
    <>
      <Sheet
        open={Boolean(track)}
        onOpenChange={(open) => {
          if (!open) closeAddToPlaylist();
        }}
        title="Tambah ke playlist"
        description={track.title}
      >
        <div className="flex flex-col gap-2.5">
          <Button
            variant="primary"
            onClick={() => setCreateOpen(true)}
            className="w-full justify-start"
          >
            <Plus size={20} weight="bold" aria-hidden="true" />
            <span>+ Playlist baru</span>
          </Button>

          {playlists.length === 0 ? (
            <p className="py-4 text-center text-[14px] text-[var(--ink-muted)]">
              Belum ada playlist. Buat dulu di atas.
            </p>
          ) : (
            playlists.map((playlist) => (
              <button
                key={playlist.id}
                type="button"
                onClick={async () => {
                  await addTrackToPlaylist(playlist.id, track, (id) => router.push(`/playlist/${id}`));
                  closeAddToPlaylist();
                }}
                className="nb-press flex min-h-[54px] w-full items-center gap-3 rounded-[12px] border-[2px] border-[var(--ink)] bg-[var(--paper)] px-3.5 py-2 text-left shadow-[var(--shadow-sm)] cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: playlist.pigment }}
                  className="h-9 w-9 shrink-0 rounded-[8px] border-[2px] border-[var(--ink)]"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-bold">{playlist.name}</p>
                  <p className="text-[12px] font-medium text-[var(--ink-muted)]">
                    {playlist.tracks.length} lagu
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </Sheet>

      <PlaylistFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        onSubmit={async (name, pigment) => {
          const created = await createPlaylist(name, pigment);
          if ('error' in created) return created;
          await addTrackToPlaylist(created.id, track, (id) => router.push(`/playlist/${id}`));
          closeAddToPlaylist();
          return {};
        }}
      />
    </>
  );
}
