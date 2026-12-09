import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import WelcomePage from '@/app/(auth)/welcome/page';
import LoginPage from '@/app/(auth)/login/page';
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

  it('renders GuestNudgeSheet when open and dismisses cleanly on Lewati', () => {
    useAuthStore.setState({ status: 'guest', guestNudgeOpen: true, hasShownGuestNudge: true });
    render(<GuestNudgeSheet />);

    expect(screen.getByText('Masuk untuk menyimpan selamanya')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Lewati' }));
    expect(useAuthStore.getState().guestNudgeOpen).toBe(false);
  });
});
