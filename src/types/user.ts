export type GoalType = 'lose' | 'gain' | 'maintain' | 'healthy';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';

export interface WeightEntry {
  date: string;     // YYYY-MM-DD
  weightKg: number;
  loggedAt: string; // ISO string
}

export interface UserProfile {
  id: string;
  name: string;
  displayName: string;
  avatar?: string;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  age: number;
  gender: 'male' | 'female';
  goalType: GoalType;
  activityLevel: ActivityLevel;
  dailyCalorieTarget: number;
  dailyProteinTarget: number;
  dailyCarbsTarget: number;
  dailyFatTarget: number;
  dailyWaterTargetMl: number;
  streakDays: number;
  totalFoodsLogged: number;
  memberSince: string; // ISO date string
  badges: Badge[];
  onboardingDone: boolean;
  weightLog: WeightEntry[];
}

export interface Badge {
  id: string;
  name: string;
  emoji: string;
  description: string;
  earnedAt: string;
}
