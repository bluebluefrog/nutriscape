export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface FoodItem {
  id: string;
  name: string;
  emoji: string;
  iconBg: string;
  weightG: number;
  weightLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  loggedAt: string; // ISO date string
  mealType: MealType;
}

export interface MealSection {
  type: MealType;
  label: string;
  time: string;
  totalCalories: number;
  items: FoodItem[];
}

export interface MacroData {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface RecentFoodItem {
  id: string;
  name: string;
  emoji: string;
  detail: string;
  calories: number;
}
