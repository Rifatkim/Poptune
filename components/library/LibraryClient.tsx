'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, MusicNotes, Plus } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { AlbumCard } from '@/components/music/AlbumCard';
import { PlaylistFormDialog } from '@/components/music/PlaylistFormDialog';
import { useAuthStore } from '@/stores/auth';
import { useLibraryStore } from '@/stores/library';

type LibraryTab = 'playlist' | 'artis' | 'album';

export function LibraryClient() {
  const [tab, setTab] = useState<LibraryTab>('playlist');
  const [createOpen, setCreateOpen] = useState(false);

  const authStatus = useAuthStore((s) => s.status);
  const requestGuestNudge = useAuthStore((s) => s.requestGuestNudge);

  const likedTracks = useLibraryStore((s) => s.likedTracks);
  const followedArtists = useLibraryStore((s) => s.followedArtists);
  const playlists = useLibraryStore((s) => s.playlists);
  const recentPlays = useLibraryStore((s) => s.recentPlays);
  const createPlaylist = useLibraryStore((s) => s.createPlaylist);

  const handleOpenCreatePlaylist = () => {
    if (authStatus !== 'authenticated') {
      requestGuestNudge();
      return;
    }
    setCreateOpen(true);
  };

  const savedArtists = useMemo(() => {
    const map = new Map<number, { id: number; name: string; picture: string; followed: boolean }>();
    for (const a of followedArtists) {
      map.set(a.id, { id: a.id, name: a.name, picture: a.picture, followed: true });
    }
    for (const t of [...likedTracks, ...recentPlays]) {
      if (t.artistId && !map.has(t.artistId)) {
        map.set(t.artistId, {
          id: t.artistId,
          name: t.artistName,
          picture: t.artistPicture,
          followed: false,
        });
      }
    }
    return Array.from(map.values());
  }, [followedArtists, likedTracks, recentPlays]);

  const savedAlbums = useMemo(() => {
    const map = new Map<
      number,
      { id: number; title: string; artistName: string; cover: string }
    >();
    for (const t of [...likedTracks, ...recentPlays]) {
      if (t.albumId && !map.has(t.albumId)) {
        map.set(t.albumId, {
          id: t.albumId,
          title: t.albumTitle,
          artistName: t.artistName,
          cover: t.coverBig || t.cover,
        });
      }
    }
    return Array.from(map.values());
  }, [likedTracks, recentPlays]);

  return (
    <main className="relative flex min-h-full flex-col gap-5 px-[20px] pt-[calc(20px+env(safe-area-inset-top,0px))] pb-6">
      <header className="shrink-0">
        <p className="font-[family-name:var(--font-mono)] text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
          LIBRARY
        </p>
        <h1 className="mt-0.5 font-[family-name:var(--font-display)] text-[32px] font-extrabold leading-tight tracking-[-0.02em]">
          Koleksimu
        </h1>
      </header>

      <div
        data-testid="library-filter-chips"
        className="flex shrink-0 items-center gap-2 overflow-x-auto no-scrollbar py-1"
      >
        <Chip active={tab === 'playlist'} onClick={() => setTab('playlist')}>
          Playlist
        </Chip>
        <Chip active={tab === 'artis'} onClick={() => setTab('artis')}>
          Artis
        </Chip>
        <Chip active={tab === 'album'} onClick={() => setTab('album')}>
          Album
        </Chip>
      </div>

      {tab === 'playlist' && (
        <section className="flex shrink-0 flex-col gap-3">
          {/* Liked Songs prominent pink card */}
          <Link
            href="/liked"
            className="nb-press flex items-center gap-4 rounded-[14px] border-[2.5px] border-[var(--ink)] bg-[var(--love)] p-4 text-[#121212] shadow-[var(--shadow-md)]"
          >
            <div className="flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-[10px] border-[2.5px] border-[#121212] bg-[var(--paper)]">
              <Heart size={28} weight="fill" className="text-[var(--love)]" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-[family-name:var(--font-display)] text-[20px] font-extrabold leading-tight">
                Liked Songs
              </h2>
              <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[13px] font-bold tabular-nums opacity-85">
                {likedTracks.length} lagu disukai
              </p>
            </div>
          </Link>

          {/* User playlists */}
          {playlists.length === 0 ? (
            <EmptyState
              title="Belum ada playlist"
              description="Buat playlist pertamamu untuk mengumpulkan lagu sesuai warna dan suasana."
              actionLabel="Buat yang pertama"
              onAction={handleOpenCreatePlaylist}
            />
          ) : (
            <div className="flex flex-col gap-2.5">
              {playlists.map((playlist) => (
                <Link
                  key={playlist.id}
                  href={`/playlist/${playlist.id}`}
                  className="nb-press flex min-h-[72px] items-center gap-3.5 rounded-[12px] border-[2.5px] border-[var(--ink)] bg-[var(--card)] p-3 shadow-[var(--shadow-sm)]"
                >
                  <div
                    style={{ backgroundColor: playlist.pigment }}
                    className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[8px] border-[2px] border-[var(--ink)] text-[#121212]"
                  >
                    <MusicNotes size={24} weight="fill" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-[family-name:var(--font-display)] text-[17px] font-bold">
                      {playlist.name}
                    </p>
                    <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[12px] font-bold tabular-nums text-[var(--ink-muted)]">
                      {playlist.tracks.length} lagu
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Sole --shadow-lg focal CTA placed directly below the bottom-most playlist */}
          <div className="mt-1 flex justify-center">
            <Button
              variant="primary"
              shadow="lg"
              aria-label="+ Playlist"
              onClick={handleOpenCreatePlaylist}
              className="rounded-full px-6"
            >
              <Plus size={20} weight="bold" aria-hidden="true" />
              <span>Playlist</span>
            </Button>
          </div>
        </section>
      )}

      {tab === 'artis' && (
        <section>
          {savedArtists.length === 0 ? (
            <EmptyState
              title="Belum ada artis tersimpan"
              description="Sukai atau putar lagu untuk melihat artis favoritmu di sini."
            />
          ) : (
            <div className="grid grid-cols-2 gap-[12px]">
              {savedArtists.map((artist) => (
                <Link
                  key={artist.id}
                  href={`/artist/${artist.id}`}
                  className="nb-press flex flex-col items-center gap-2.5 rounded-[12px] border-[2.5px] border-[var(--ink)] bg-[var(--card)] p-4 text-center shadow-[var(--shadow-sm)]"
                >
                  <div className="relative h-[80px] w-[80px] overflow-hidden rounded-full border-[2.5px] border-[var(--ink)]">
                    <Image
                      src={artist.picture}
                      alt={`Foto artis ${artist.name}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <p className="w-full truncate font-[family-name:var(--font-display)] text-[15px] font-bold">
                    {artist.name}
                  </p>
                  {artist.followed && (
                    <span className="rounded-full border-[1.5px] border-[var(--ink)] bg-[var(--now)] px-2.5 py-0.5 text-[11px] font-extrabold text-[#121212]">
                      Mengikuti
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}

          {/* Sole --shadow-lg focal CTA placed directly below the bottom-most playlist */}
          <div className="mt-1 flex justify-center">
            <Button
              variant="primary"
              shadow="lg"
              aria-label="+ Playlist"
              onClick={handleOpenCreatePlaylist}
              className="rounded-full px-6"
            >
              <Plus size={20} weight="bold" aria-hidden="true" />
              <span>Playlist</span>
            </Button>
          </div>
        </section>
      )}

      {tab === 'album' && (
        <section>
          {savedAlbums.length === 0 ? (
            <EmptyState
              title="Belum ada album tersimpan"
              description="Sukai atau putar lagu untuk mengumpulkan album di sini."
            />
          ) : (
            <div className="grid grid-cols-2 gap-[12px] py-1">
              {savedAlbums.map((album, idx) => (
                <AlbumCard
                  key={album.id}
                  title={album.title}
                  subtitle={album.artistName}
                  imageUrl={album.cover}
                  href={`/album/${album.id}`}
                  tiltIndex={idx}
                />
              ))}
            </div>
          )}

          {/* Sole --shadow-lg focal CTA placed directly below the bottom-most playlist */}
          <div className="mt-1 flex justify-center">
            <Button
              variant="primary"
              shadow="lg"
              aria-label="+ Playlist"
              onClick={handleOpenCreatePlaylist}
              className="rounded-full px-6"
            >
              <Plus size={20} weight="bold" aria-hidden="true" />
              <span>Playlist</span>
            </Button>
          </div>
        </section>
      )}

      <PlaylistFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        onSubmit={async (name, pigment) => {
          const res = await createPlaylist(name, pigment);
          return 'error' in res ? res : {};
        }}
      />
    </main>
  );
}
