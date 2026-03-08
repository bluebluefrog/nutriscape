import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '@/utils/mmkvStorage';
import { FoodItem, MealSection, MealType } from '@/types/food';
import { FoodEntry } from '@/data/foodDatabase';
import { computeStreak } from '@/utils/history';
import { useUserStore } from '@/stores/userStore';
import { useNutritionStore } from '@/stores/nutritionStore';
import { localDateKey } from '@/utils/time';

const MEAL_LABELS: Record<MealType, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
  snack: '加餐',
};

const MEAL_ORDER: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

function todayKey(): string {
  return localDateKey();
}

function syncStreak(history: Record<string, FoodItem[]>) {
  const streak = computeStreak(history);
  useUserStore.getState().syncStreakAndBadges(streak);
}

interface FoodState {
  // todayKey → FoodItem[] mapping for multi-day support
  history: Record<string, FoodItem[]>;
  // dateKey → calorie target snapshot at time of logging
  targetHistory: Record<string, number>;
  // FoodEntry IDs that the user has favorited (stored as array for JSON compat)
  favorites: string[];
  // User-created custom foods (persisted); IDs always start with "custom_"
  customFoods: FoodEntry[];
  addFood: (food: FoodItem, dateKey?: string) => void;
  removeFood: (id: string) => void;
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  addCustomFood: (entry: FoodEntry) => void;
  removeCustomFood: (id: string) => void;
  getMealSections: () => MealSection[];
  getTotalCalories: () => number;
  getTodayFoods: () => FoodItem[];
}

export const useFoodStore = create<FoodState>()(
  persist(
    (set, get) => ({
      history: {},
      targetHistory: {},
      favorites: [],
      customFoods: [],

      addCustomFood: (entry) => set((s) => ({ customFoods: [...s.customFoods, entry] })),
      removeCustomFood: (id) => set((s) => ({
        customFoods: s.customFoods.filter((e) => e.id !== id),
        // Also purge from favorites to prevent stale IDs
        favorites: s.favorites.filter((f) => f !== id),
      })),

      toggleFavorite: (id) => {
        set((s) => ({
          favorites: s.favorites.includes(id)
            ? s.favorites.filter((f) => f !== id)
            : [...s.favorites, id],
        }));
      },

      isFavorite: (id) => get().favorites.includes(id),

      addFood: (food, dateKey) => {
        const key = dateKey ?? todayKey();
        const target = useNutritionStore.getState().targets.calories;
        set((s) => ({
          history: {
            ...s.history,
            [key]: [...(s.history[key] ?? []), food],
          },
          targetHistory: {
            ...s.targetHistory,
            [key]: target,
          },
        }));
        syncStreak(get().history);
      },

      removeFood: (id) => {
        const key = todayKey();
        set((s) => {
          const updated = (s.history[key] ?? []).filter((f) => f.id !== id);
          const newHistory = { ...s.history };
          if (updated.length === 0) {
            delete newHistory[key];
          } else {
            newHistory[key] = updated;
          }
          return { history: newHistory };
        });
        syncStreak(get().history);
      },

      getTodayFoods: () => get().history[todayKey()] ?? [],

      getMealSections: () => {
        const todayFoods = get().history[todayKey()] ?? [];
        return MEAL_ORDER.map((type) => {
          const items = todayFoods.filter((f) => f.mealType === type);
          const totalCalories = items.reduce((sum, f) => sum + f.calories, 0);
          const firstItem = items[0];
          const time = firstItem
            ? new Date(firstItem.loggedAt).toLocaleTimeString('zh-CN', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              })
            : '';
          return {
            type,
            label: MEAL_LABELS[type],
            time,
            totalCalories,
            items,
          } as MealSection;
        }).filter((s) => s.type !== 'snack' || s.items.length > 0);
      },

      getTotalCalories: () => {
        const todayFoods = get().history[todayKey()] ?? [];
        return todayFoods.reduce((sum, f) => sum + f.calories, 0);
      },
    }),
    {
      name: 'nutriscape-food',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
