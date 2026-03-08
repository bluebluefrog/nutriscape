export type ExerciseCategory = 'cardio' | 'strength' | 'flexibility' | 'sports' | 'daily';

export interface ExerciseDbEntry {
  id: string;
  name: string;
  category: ExerciseCategory;
  categoryLabel: string;
  metValue: number;
  emoji: string;
  iconBg: string;
}

export interface ExerciseEntry {
  id: string;
  name: string;
  category: ExerciseCategory;
  categoryLabel: string;
  durationMinutes: number;
  caloriesBurned: number;
  metValue: number;
  emoji: string;
  loggedAt: string;
}
