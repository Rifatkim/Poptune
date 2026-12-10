import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import WelcomePage from '@/app/(auth)/welcome/page';
import LoginPage from '@/app/(auth)/login/page';
import OnboardingPage from '@/app/(auth)/onboarding/page';
import { GuestNudgeSheet } from '@/components/auth/GuestNudgeSheet';
import { useAuthStore } from '@/stores/auth';

const pushMock = vi.fn();
const replaceMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, replace: replaceMock, back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

describe('Welcome, Login, and GuestNudgeSheet', () => {
  beforeEach(() => {
    pushMock.mockReset();
    replaceMock.mockReset();
    window.localStorage.clear();
    useAuthStore.getState().reset();
  });

  it('renders Welcome poster, tagline, and enters Guest Mode on Coba tanpa akun', () => {
    render(<WelcomePage />);

    expect(screen.getByText('Poptune')).toBeInTheDocument();
    expect(screen.getByText('Turn it up. Make it pop.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Lanjut dengan Google/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Masuk dengan email/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Coba tanpa akun/i }));
    expect(useAuthStore.getState().status).toBe('guest');
    expect(replaceMock).toHaveBeenCalledWith('/');
  });

  it('preserves entered email and shows inline validation error on Login failure', async () => {
    render(<LoginPage />);

    const emailInput = screen.getByLabelText(/Email/i);
    const passInput = screen.getByLabelText(/Kata sandi/i);

    fireEvent.change(emailInput, { target: { value: 'bukan-email' } });
    fireEvent.change(passInput, { target: { value: '123' } });
    fireEvent.click(screen.getByRole('button', { name: /Masuk sekarang/i }));

    await waitFor(() => {
      expect(screen.getByText(/Format email tidak valid/i)).toBeInTheDocument();
    });
    expect(screen.getByDisplayValue('bukan-email')).toBeInTheDocument();

    const guestFallback = screen.getByRole('button', { name: /Coba tanpa akun/i });
    expect(guestFallback.className).toContain('min-h-[44px]');
  });

  it('triggers signInWithGoogle when Lanjut dengan Google is clicked on /login', async () => {
    const googleSpy = vi.fn().mockResolvedValue({});
    useAuthStore.setState({ signInWithGoogle: googleSpy });

    render(<LoginPage />);

    const googleBtn = screen.getByRole('button', { name: /Lanjut dengan Google/i });
    fireEvent.click(googleBtn);

    await waitFor(() => {
      expect(googleSpy).toHaveBeenCalledTimes(1);
    });
  });

  it('renders GuestNudgeSheet when open and dismisses cleanly on Nanti saja', () => {
    useAuthStore.setState({ status: 'guest', guestNudgeOpen: true, hasShownGuestNudge: true });
    render(<GuestNudgeSheet />);

    expect(screen.getByText('Masuk dulu untuk fitur ini')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Nanti saja' }));
    expect(useAuthStore.getState().guestNudgeOpen).toBe(false);
  });

  it('requires display name on /onboarding for first-time Google user and redirects to / on save', async () => {
    const completeSpy = vi.fn().mockResolvedValue({});
    useAuthStore.setState({
      status: 'authenticated',
      needsOnboarding: true,
      user: { id: 'u1', email: 'rifat@gmail.com', displayName: 'Google Name' },
      completeOnboarding: completeSpy,
    });

    render(<OnboardingPage />);

    const nameInput = screen.getByLabelText(/Nama tampilan/i) as HTMLInputElement;
    expect(nameInput.value).toBe('Google Name');

    fireEvent.change(nameInput, { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: /Simpan & mulai dengar/i }));
    await waitFor(() => {
      expect(screen.getByText(/Nama tampilan wajib diisi/i)).toBeInTheDocument();
    });
    expect(completeSpy).not.toHaveBeenCalled();

    fireEvent.change(nameInput, { target: { value: 'Rifat Pop' } });
    fireEvent.click(screen.getByRole('button', { name: /Simpan & mulai dengar/i }));

    await waitFor(() => {
      expect(completeSpy).toHaveBeenCalledWith('Rifat Pop');
      expect(replaceMock).toHaveBeenCalledWith('/');
    });
  });
});
