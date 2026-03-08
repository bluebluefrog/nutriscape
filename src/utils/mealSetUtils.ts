/**
 * mealSetUtils.ts — pure functions for meal set operations.
 * No store imports — fully testable in Jest without Expo runtime.
 */

import { MealSet, MealSetItem } from '@/types/mealSet';
import { FoodItem, MealType } from '@/types/food';

/**
 * Convert a MealSet's snapshot items into FoodItem[] ready for foodStore.addFood.
 *
 * ID protocol: `custom_${setId}_${index}_${timestamp}`
 *   – "custom_" prefix: identifies non-database entries (consistent with Phase 8)
 *   – setId fragment: traceable back to its meal set origin
 *   – index: prevents collision when two items share the same timestamp bucket
 *
 * @param set        The MealSet whose items to expand
 * @param mealType   The target meal slot (breakfast / lunch / dinner / snack)
 * @param dateKey    YYYY-MM-DD local date key (from localDateKey())
 * @returns          FoodItem[] ready to be passed to foodStore.addFood one by one
 */
export function mealSetToFoodItems(
  set: MealSet,
  mealType: MealType,
  dateKey: string
): FoodItem[] {
  const now = new Date().toISOString();
  const tsBase = Date.now();

  return set.items.map((item: MealSetItem, index: number): FoodItem => ({
    id: `custom_${set.id}_${index}_${tsBase + index}`,
    name: item.foodName,
    emoji: item.foodEmoji,
    iconBg: '#F0EDFF',          // consistent with Phase 8 custom food iconBg
    weightG: item.weightG,
    weightLabel: item.weightLabel,
    calories: item.calories,
    protein: item.protein,
    carbs: item.carbs,
    fat: item.fat,
    loggedAt: now,
    mealType,
  }));
}

/**
 * Build a MealSetItem snapshot from an ad-hoc food pick during set creation.
 * Separates the "take a snapshot" concern from the store.
 */
export function buildMealSetItem(
  foodName: string,
  foodEmoji: string,
  calories: number,
  protein: number,
  carbs: number,
  fat: number,
  weightG: number
): MealSetItem {
  return {
    foodName,
    foodEmoji,
    calories: Math.round(calories),
    protein: Math.round(protein * 10) / 10,
    carbs: Math.round(carbs * 10) / 10,
    fat: Math.round(fat * 10) / 10,
    weightG,
    weightLabel: `${weightG}g`,
  };
}
