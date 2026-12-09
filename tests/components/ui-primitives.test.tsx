import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { ToastViewport } from '@/components/ui/ToastViewport';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { useToastStore } from '@/stores/toast';

describe('Neo-brutal UI primitives and toast system', () => {
  beforeEach(() => {
    useToastStore.getState().clearAll();
  });

  it('renders Button variants with >= 44px touch target, neo-brutal tokens, and 72px play size', () => {
    const { rerender } = render(<Button variant="primary">Putar</Button>);
    const primary = screen.getByRole('button', { name: 'Putar' });
    expect(primary.className).toContain('min-h-[44px]');
    expect(primary.className).toContain('min-w-[44px]');
    expect(primary.className).toContain('bg-[var(--now)]');
    expect(primary.className).toContain('nb-press');

    rerender(
      <Button variant="primary" size="play" aria-label="Putar lagu">
        ▶
      </Button>,
    );
    const playBtn = screen.getByRole('button', { name: 'Putar lagu' });
    expect(playBtn.className).toContain('w-[72px]');
    expect(playBtn.className).toContain('h-[72px]');
    expect(playBtn.className).toContain('rounded-full');
  });

  it('renders Chip with aria-pressed and high-contrast inverted active styling', () => {
    render(<Chip active>Semua</Chip>);
    const chip = screen.getByRole('button', { name: 'Semua' });
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    expect(chip.className).toContain('bg-[var(--ink)]');
    expect(chip.className).toContain('text-[var(--paper)]');
  });

  it('renders Input at 16px with clear button and inline alert error', () => {
    const onClear = vi.fn();
    render(
      <Input
        label="Cari"
        value="hindia"
        onChange={vi.fn()}
        onClear={onClear}
        error="Wajib diisi"
      />,
    );

    const input = screen.getByDisplayValue('hindia');
    expect(input.className).toContain('text-[16px]');
    expect(input.className).toContain('focus-visible:outline-none');
    expect(screen.getByRole('alert')).toHaveTextContent('Wajib diisi');

    fireEvent.click(screen.getByRole('button', { name: 'Hapus' }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('renders ToastViewport action button, invokes callback, and dismisses toast', () => {
    const onUndo = vi.fn();
    useToastStore.getState().show({
      variant: 'danger',
      message: 'Playlist dihapus',
      durationMs: 5000,
      action: { label: 'Urungkan', onClick: onUndo },
    });

    render(<ToastViewport />);
    expect(screen.getByText('Playlist dihapus')).toBeInTheDocument();

    const undoBtn = screen.getByRole('button', { name: 'Urungkan' });
    expect(undoBtn.className).toContain('min-h-[44px]');
    expect(undoBtn.className).toContain('bg-[#FFF4E2]');
    expect(undoBtn.className).toContain('text-[#121212]');

    fireEvent.click(undoBtn);
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(useToastStore.getState().toasts).toHaveLength(0);
  });

  it('renders ErrorCard with retry action', () => {
    const onRetry = vi.fn();
    render(<ErrorCard onRetry={onRetry} />);
    fireEvent.click(screen.getByRole('button', { name: 'Coba lagi' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
