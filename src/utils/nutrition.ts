import { FoodItem, MacroData } from '@/types/food';
import { UserProfile, ActivityLevel, GoalType } from '@/types/user';

export function sumMacros(foods: FoodItem[]): MacroData {
  return foods.reduce(
    (acc, f) => ({
      calories: acc.calories + f.calories,
      protein: acc.protein + f.protein,
      carbs: acc.carbs + f.carbs,
      fat: acc.fat + f.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_ADJUSTMENTS: Record<GoalType, number> = {
  lose: -500,
  gain: 300,
  maintain: 0,
  healthy: 0,
};

/** Standard macro split: protein 30%, carbs 40%, fat 30% of calories. */
export function calculateMacroTargets(calories: number): { protein: number; carbs: number; fat: number } {
  return {
    protein: Math.round(calories * 0.30 / 4),
    carbs: Math.round(calories * 0.40 / 4),
    fat: Math.round(calories * 0.30 / 9),
  };
}

/** Mifflin-St Jeor BMR then apply TDEE and goal adjustment. */
export function calculateDailyCalorieTarget(profile: UserProfile): number {
  const { weightKg, heightCm, age, gender, activityLevel, goalType } = profile;
  const bmr =
    gender === 'male'
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
  const tdee = bmr * ACTIVITY_MULTIPLIERS[activityLevel];
  return Math.round(tdee + GOAL_ADJUSTMENTS[goalType]);
}
