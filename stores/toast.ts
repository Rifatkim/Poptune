'use client';

import { create } from 'zustand';

export type ToastVariant = 'ok' | 'info' | 'danger';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  message: string;
  durationMs?: number;
  action?: ToastAction;
}

interface ToastState {
  toasts: ToastItem[];
  show: (input: Omit<ToastItem, 'id'>) => string;
  dismiss: (id: string) => void;
  clearAll: () => void;
}

const timers = new Map<string, ReturnType<typeof setTimeout>>();

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],

  show: (input) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const duration = input.durationMs ?? 3200;
    const item: ToastItem = { ...input, id };

    set((state) => ({ toasts: [...state.toasts.slice(-2), item] }));

    if (duration > 0) {
      const timer = setTimeout(() => {
        timers.delete(id);
        get().dismiss(id);
      }, duration);
      timers.set(id, timer);
    }

    return id;
  },

  dismiss: (id) => {
    const timer = timers.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.delete(id);
    }
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },

  clearAll: () => {
    timers.forEach((timer) => clearTimeout(timer));
    timers.clear();
    set({ toasts: [] });
  },
}));
