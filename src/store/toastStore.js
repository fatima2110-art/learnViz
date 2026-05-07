import { create } from 'zustand';

let nextId = 1;

export const useToastStore = create((set, get) => ({
  toasts: [],
  addToast: ({ message, variant = 'default', duration = 4000 }) => {
    const id = nextId++;
    set((state) => ({
      toasts: [...state.toasts, { id, message, variant, duration }],
    }));
    if (duration > 0) {
      setTimeout(() => get().removeToast(id), duration);
    }
    return id;
  },
  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

export const toast = {
  show: (message, opts) => useToastStore.getState().addToast({ message, ...opts }),
  success: (message, opts) =>
    useToastStore.getState().addToast({ message, variant: 'success', ...opts }),
  error: (message, opts) =>
    useToastStore.getState().addToast({ message, variant: 'error', ...opts }),
};
