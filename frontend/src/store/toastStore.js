import { create } from 'zustand';

export const useToastStore = create((set) => ({
  toasts: [],
  push: (toast) =>
    set((state) => ({
      toasts: [...state.toasts, { id: crypto.randomUUID(), type: 'success', ...toast }]
    })),
  remove: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id)
    }))
}));
