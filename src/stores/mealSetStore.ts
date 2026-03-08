/**
 * mealSetStore.ts — Zustand store for Meal Sets
 *
 * Storage layout: Record<string, MealSet> (id → MealSet)
 *   → O(1) lookup / delete by id
 *   → JSON serialisation matches the project-wide Record<K, V> convention
 *
 * AsyncStorage key: 'nutriscape_meal_sets'
 * Estimated max payload: 50 sets × ~5 items × ~200B ≈ 50 KB — well within 5 MB limit.
 * Mitigation: totalCalories is pre-computed so the read path never iterates items.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '@/utils/mmkvStorage';
import { MealSet, MealSetItem } from '@/types/mealSet';

// ─── Store interface ────────────────────────────────────────────────────────────

interface MealSetState {
  /** Primary storage: id → MealSet */
  sets: Record<string, MealSet>;

  // ── Write actions ────────────────────────────────────────────────────────────

  /** Create a new meal set. ID is auto-generated. */
  addSet(name: string, emoji: string, items: MealSetItem[]): MealSet;

  /** Delete a meal set by id. No-op if not found. */
  removeSet(id: string): void;

  /** Rename a set or swap its emoji (lightweight metadata-only update). */
  renameSet(id: string, name: string, emoji: string): void;

  // ── Read helpers ─────────────────────────────────────────────────────────────

  /** Returns all sets as an array, sorted most-recently-created first. */
  getSetsArray(): MealSet[];
}

// ─── Store implementation ──────────────────────────────────────────────────────

export const useMealSetStore = create<MealSetState>()(
  persist(
    (set, get) => ({
      sets: {},

      addSet(name, emoji, items) {
        const id = `mealset_${Date.now()}`;
        const totalCalories = items.reduce((s, it) => s + it.calories, 0);
        const totalProtein  = Math.round(items.reduce((s, it) => s + it.protein, 0) * 10) / 10;
        const totalCarbs    = Math.round(items.reduce((s, it) => s + it.carbs,   0) * 10) / 10;
        const totalFat      = Math.round(items.reduce((s, it) => s + it.fat,     0) * 10) / 10;
        const newSet: MealSet = {
          id,
          name: name.trim(),
          emoji: emoji || '🍽️',
          items,
          totalCalories,
          totalProtein,
          totalCarbs,
          totalFat,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ sets: { ...s.sets, [id]: newSet } }));
        return newSet;
      },

      removeSet(id) {
        set((s) => {
          const next = { ...s.sets };
          delete next[id];
          return { sets: next };
        });
      },

      renameSet(id, name, emoji) {
        set((s) => {
          if (!s.sets[id]) return s;
          return {
            sets: {
              ...s.sets,
              [id]: { ...s.sets[id], name: name.trim(), emoji: emoji || '🍽️' },
            },
          };
        });
      },

      getSetsArray() {
        return Object.values(get().sets).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      },
    }),
    {
      name: 'nutriscape_meal_sets',
      storage: createJSONStorage(() => zustandStorage),
      // Only persist the `sets` dict — actions are never serialised
      partialize: (s) => ({ sets: s.sets }),
    }
  )
);
