import { create } from 'zustand';
import { TimeOfDay } from '@/types/scene';
import { getCurrentTimeOfDay } from '@/utils/time';

interface ToastItem {
  id: string;
  message: string;
}

interface UIState {
  timeOfDay: TimeOfDay;
  toasts: ToastItem[];
  setTimeOfDay: (t: TimeOfDay) => void;
  showToast: (message: string) => void;
  dismissToast: (id: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  timeOfDay: getCurrentTimeOfDay(),
  toasts: [],
  setTimeOfDay: (timeOfDay) => set({ timeOfDay }),
  showToast: (message) => {
    const id = Date.now().toString();
    set((s) => ({ toasts: [...s.toasts, { id, message }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 2500);
  },
  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
