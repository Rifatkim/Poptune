import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LibraryClient } from '@/components/library/LibraryClient';
import LikedSongsPage from '@/app/(app)/liked/page';
import PlaylistDetailPage from '@/app/(app)/playlist/[id]/page';
import ProfilePage from '@/app/(app)/profile/page';
import { useLibraryStore } from '@/stores/library';
import { usePreferencesStore } from '@/stores/preferences';
import { useToastStore } from '@/stores/toast';
import { useAuthStore } from '@/stores/auth';

const pushMock = vi.fn();
const replaceMock = vi.fn();
let mockParamId = 'pl-test';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, replace: replaceMock, back: vi.fn() }),
  useParams: () => ({ id: mockParamId }),
  usePathname: () => '/library',
}));

describe('Library, Playlist Detail, and Profile screens', () => {
  beforeEach(() => {
    window.localStorage.clear();
    pushMock.mockReset();
    replaceMock.mockReset();
    useLibraryStore.getState().reset();
    useToastStore.getState().clearAll();
    usePreferencesStore.setState({ theme: 'light', reducedMotion: false, hydrated: true });
    useAuthStore.setState({ status: 'guest', user: null, guestNudgeOpen: false, hasShownGuestNudge: false });
  });

  it('renders Koleksimu, Liked Songs pink card, and creates playlist via + Playlist dialog when authenticated', async () => {
    useAuthStore.setState({
      status: 'authenticated',
      user: { id: 'user-1', email: 'u@test.com', displayName: 'Rifat' },
    });
    await useLibraryStore.getState().load('guest');
    render(<LibraryClient />);

    expect(screen.getByText('Koleksimu')).toBeInTheDocument();
    expect(screen.getByText('Liked Songs')).toBeInTheDocument();
    expect(screen.getByTestId('library-filter-chips').className).toContain('shrink-0');
    expect(screen.getByRole('button', { name: 'Playlist' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Artis' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Album' })).toBeInTheDocument();

    const fab = screen.getByRole('button', { name: /\+ Playlist/i });
    expect(fab.className).toContain('shadow-[var(--shadow-lg)]');

    fireEvent.click(fab);
    const nameInput = screen.getByLabelText(/Nama playlist/i);
    fireEvent.change(nameInput, { target: { value: 'Indie Sore' } });
    fireEvent.click(screen.getByRole('button', { name: 'Buat playlist' }));

    await waitFor(() => {
      expect(screen.getByText('Indie Sore')).toBeInTheDocument();
    });
  });

  it('allows Guest Mode to open Koleksimu and opens login prompt when tapping + Playlist', async () => {
    await useLibraryStore.getState().load('guest');
    render(<LibraryClient />);

    expect(screen.getByText('Koleksimu')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /\+ Playlist/i }));
    expect(useAuthStore.getState().guestNudgeOpen).toBe(true);
    expect(screen.queryByLabelText(/Nama playlist/i)).not.toBeInTheDocument();
  });

  it('requires confirmation dialog showing playlist name before deleting with 5s undo', async () => {
    useAuthStore.setState({
      status: 'authenticated',
      user: { id: 'user-1', email: 'u@test.com', displayName: 'Rifat' },
    });
    await useLibraryStore.getState().load('guest');
    const created = await useLibraryStore.getState().createPlaylist('Malam Tenang', '#8CC8FF');
    if (!('id' in created)) throw new Error('expected playlist');
    mockParamId = created.id;

    render(<PlaylistDetailPage />);
    expect(screen.getByText('Malam Tenang')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Hapus playlist/i }));
    expect(screen.getByText(/Hapus "Malam Tenang"\?/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Hapus$/i }));
    expect(useLibraryStore.getState().playlists).toHaveLength(0);
    expect(useToastStore.getState().toasts.some((t) => t.action?.label === 'Urungkan')).toBe(true);
  });

  it('toggles dark mode and reduced motion in Profile settings', () => {
    render(<ProfilePage />);

    const darkToggle = screen.getByRole('switch', { name: /Tema gelap/i });
    const motionToggle = screen.getByRole('switch', { name: /Kurangi animasi/i });

    fireEvent.click(darkToggle);
    expect(usePreferencesStore.getState().theme).toBe('dark');

    fireEvent.click(motionToggle);
    expect(usePreferencesStore.getState().reducedMotion).toBe(true);
    expect(screen.queryByText(/Poptune — Turn it up\. Make it pop\./i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Ubah foto profil/i }));
    expect(useAuthStore.getState().guestNudgeOpen).toBe(true);
  });

  it('shows 3 newest followed artists preview on Profile and opens floating modal for all', () => {
    useLibraryStore.setState({
      followedArtists: [
        { id: 1, name: 'Hindia', picture: '/cover.jpg' },
        { id: 2, name: 'Tulus', picture: '/cover.jpg' },
        { id: 3, name: 'Mahalini', picture: '/cover.jpg' },
        { id: 4, name: 'NIKI', picture: '/cover.jpg' },
      ],
    });

    render(<ProfilePage />);

    expect(screen.getByText('Hindia')).toBeInTheDocument();
    expect(screen.getByText('Tulus')).toBeInTheDocument();
    expect(screen.getByText('Mahalini')).toBeInTheDocument();
    expect(screen.queryByText('NIKI')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Lihat selengkapnya/i }));
    expect(screen.getByText('Artis yang diikuti')).toBeInTheDocument();
    expect(screen.getByText('NIKI')).toBeInTheDocument();
  });

  it('shows loading skeletons instead of false empty/not-found states while library is hydrating (Review Important #5)', () => {
    useLibraryStore.setState({ hydrated: false, playlists: [], likedTracks: [] });

    const { unmount } = render(<PlaylistDetailPage />);
    expect(screen.queryByText('Playlist tidak ditemukan')).not.toBeInTheDocument();
    unmount();

    render(<LikedSongsPage />);
    expect(screen.queryByText('Belum ada lagu disukai')).not.toBeInTheDocument();
  });
});
