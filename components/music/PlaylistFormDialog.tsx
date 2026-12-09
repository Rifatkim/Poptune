'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Check } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/cn';

const SWATCHES = [
  { hex: '#FFD23F', label: 'Kuning Pop' },
  { hex: '#FF5C8A', label: 'Pink Galeri' },
  { hex: '#7CE0C3', label: 'Mint Segar' },
  { hex: '#8CC8FF', label: 'Biru Langit' },
  { hex: '#FF9F68', label: 'Jingga Senja' },
  { hex: '#C8A2FF', label: 'Lavender Zine' },
] as const;

export interface PlaylistFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  initialName?: string;
  initialPigment?: string;
  onSubmit: (name: string, pigment: string) => Promise<{ error?: string }>;
}

export function PlaylistFormDialog({
  open,
  onOpenChange,
  mode,
  initialName = '',
  initialPigment = '#FFD23F',
  onSubmit,
}: PlaylistFormDialogProps) {
  const [name, setName] = useState(initialName);
  const [pigment, setPigment] = useState(initialPigment);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(initialName);
      setPigment(initialPigment || '#FFD23F');
      setError('');
    }
  }, [open, initialName, initialPigment]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Nama playlist tidak boleh kosong');
      return;
    }
    setSaving(true);
    const res = await onSubmit(name.trim(), pigment);
    setSaving(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    onOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={mode === 'create' ? 'Playlist baru' : 'Ubah playlist'}
      description="Beri nama dan pilih warna pigment untuk cover playlist-mu."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Nama playlist"
          placeholder="Contoh: Indie Sore"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onClear={() => setName('')}
          error={error}
          maxLength={80}
          enterKeyHint="done"
          autoFocus
        />

        <div>
          <p className="mb-2 text-[14px] font-bold text-[var(--ink)]">Warna pigment cover</p>
          <div className="grid grid-cols-6 gap-2">
            {SWATCHES.map((swatch) => {
              const selected = pigment.toUpperCase() === swatch.hex;
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  aria-label={swatch.label}
                  aria-pressed={selected}
                  onClick={() => setPigment(swatch.hex)}
                  style={{ backgroundColor: swatch.hex }}
                  className={cn(
                    'nb-press flex h-[44px] w-full items-center justify-center rounded-[10px] border-[2.5px] border-[var(--ink)] text-[#121212] cursor-pointer',
                    selected ? 'shadow-[var(--shadow-sm)] ring-2 ring-[var(--action)] ring-offset-2' : 'opacity-90',
                  )}
                >
                  {selected && <Check size={18} weight="bold" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-1 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Menyimpan...' : mode === 'create' ? 'Buat playlist' : 'Simpan'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
