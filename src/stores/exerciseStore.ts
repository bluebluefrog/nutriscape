import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '@/utils/mmkvStorage';
import { ExerciseEntry } from '@/types/exercise';
import { localDateKey } from '@/utils/time';

function todayKey(): string {
  return localDateKey();
}

interface ExerciseState {
  history: Record<string, ExerciseEntry[]>;
  addExercise: (entry: ExerciseEntry) => void;
  removeExercise: (id: string) => void;
  getTodayExercises: () => ExerciseEntry[];
  getTotalBurned: () => number;
}

export const useExerciseStore = create<ExerciseState>()(
  persist(
    (set, get) => ({
      history: {},

      addExercise: (entry) => {
        const key = todayKey();
        set((s) => ({
          history: {
            ...s.history,
            [key]: [...(s.history[key] ?? []), entry],
          },
        }));
      },

      removeExercise: (id) => {
        const key = todayKey();
        set((s) => {
          const updated = (s.history[key] ?? []).filter((e) => e.id !== id);
          const newHistory = { ...s.history };
          if (updated.length === 0) {
            delete newHistory[key];
          } else {
            newHistory[key] = updated;
          }
          return { history: newHistory };
        });
      },

      getTodayExercises: () => get().history[todayKey()] ?? [],

      getTotalBurned: () => {
        const today = get().history[todayKey()] ?? [];
        return today.reduce((sum, e) => sum + e.caloriesBurned, 0);
      },
    }),
    {
      name: 'nutriscape-exercise',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
