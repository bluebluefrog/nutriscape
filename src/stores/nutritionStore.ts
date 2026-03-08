import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '@/utils/mmkvStorage';
import { MacroData } from '@/types/food';

interface NutritionTargets extends MacroData {
  waterMl: number;
}

interface NutritionState {
  targets: NutritionTargets;
  setTargets: (targets: Partial<NutritionTargets>) => void;
}

export const useNutritionStore = create<NutritionState>()(
  persist(
    (set) => ({
      targets: {
        calories: 2000,
        protein: 100,
        carbs: 250,
        fat: 67,
        waterMl: 2000,
      },
      setTargets: (update) =>
        set((s) => ({ targets: { ...s.targets, ...update } })),
    }),
    {
      name: 'nutriscape-nutrition',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
