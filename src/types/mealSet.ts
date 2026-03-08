/**
 * mealSet.ts — Meal Set types
 *
 * Design: Snapshot pattern — MealSetItem stores all nutritional values inline.
 * Sets are decoupled from FoodEntry/FoodItem IDs: deleting a custom food
 * never silently corrupts a saved meal set.
 */

/** A single food item frozen inside a meal set.
 *  All values represent the actual serving at the time the set was created. */
export interface MealSetItem {
  /** Display name — copied from FoodEntry.name at snapshot time */
  foodName: string;
  foodEmoji: string;
  /** Actual serving calories (NOT per-100g) */
  calories: number;
  protein: number; // grams
  carbs: number;   // grams
  fat: number;     // grams
  weightG: number;
  weightLabel: string; // e.g. "150g"
}

/** A named, reusable meal template composed of one or more food snapshots. */
export interface MealSet {
  /** Primary key — format: mealset_${Date.now()} */
  id: string;
  /** User-defined label, e.g. "能量早餐" */
  name: string;
  /** Single emoji representing the set, e.g. "🥗" */
  emoji: string;
  /** Ordered list of food snapshots */
  items: MealSetItem[];
  /** Pre-computed macro totals — populated at addSet() time, never re-derived at render */
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  /** ISO date string — used for sort-by-recent */
  createdAt: string;
}
