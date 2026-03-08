import { FoodItem, MealType } from '@/types/food';
import { ExerciseEntry } from '@/types/exercise';
import { localDateKey } from '@/utils/time';

const WEEK_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

export interface DayCalorieData {
  day: string;     // e.g. '周一' or '今天'
  dateKey: string; // YYYY-MM-DD
  calories: number;
  target: number;
}

export interface CalendarDay {
  day: number;       // 1-31
  dateKey: string;   // YYYY-MM-DD
  hasData: boolean;
  intensity: number; // 0-1, calories / target clamped
  isToday: boolean;
}

/** Returns calorie data for the last 7 days (oldest first, today last). */
export function getWeeklyCalories(
  history: Record<string, FoodItem[]>,
  target: number
): DayCalorieData[] {
  const result: DayCalorieData[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = localDateKey(d);
    const foods = history[key] ?? [];
    const calories = foods.reduce((sum, f) => sum + f.calories, 0);
    const label = i === 0 ? '今天' : WEEK_LABELS[d.getDay()];
    result.push({ day: label, dateKey: key, calories, target });
  }
  return result;
}

/** Returns calendar day data for the given year/month (1-indexed). */
export function getMonthCalendar(
  history: Record<string, FoodItem[]>,
  year: number,
  month: number,
  target: number
): { days: CalendarDay[]; firstDayOfWeek: number } {
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();
  const todayKey = localDateKey(new Date());

  const days: CalendarDay[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(month).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    const key = `${year}-${mm}-${dd}`;
    const foods = history[key] ?? [];
    const calories = foods.reduce((sum, f) => sum + f.calories, 0);
    const hasData = foods.length > 0;
    days.push({
      day: d,
      dateKey: key,
      hasData,
      intensity: hasData ? Math.min(1, calories / target) : 0,
      isToday: key === todayKey,
    });
  }
  return { days, firstDayOfWeek };
}

/** Computes consecutive recording streak ending today (backwards). */
export function computeStreak(history: Record<string, FoodItem[]>): number {
  let streak = 0;
  const d = new Date();
  while (true) {
    const key = localDateKey(d);
    if ((history[key] ?? []).length === 0) break;
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

// ─── Phase 6: Dashboard enriched data ────────────────────────────────────────

export interface DayCalorieDataFull {
  day: string;
  dateKey: string;
  calories: number;  // food intake
  burned: number;    // exercise burned
  net: number;       // calories - burned
  target: number;
}

export interface MealBreakdown {
  breakfast: number;
  lunch: number;
  dinner: number;
  snack: number;
  total: number;
}

export interface WeekBucket {
  label: string;       // '本周', '1周前', ...
  avgCalories: number; // avg daily intake for days with data
  avgBurned: number;
  target: number;
  daysLogged: number;
}

/** 7-day calorie data including exercise burned calories. */
export function getWeeklyCaloriesWithBurned(
  foodHistory: Record<string, FoodItem[]>,
  exerciseHistory: Record<string, ExerciseEntry[]>,
  targetHistory: Record<string, number>,
  defaultTarget: number
): DayCalorieDataFull[] {
  const result: DayCalorieDataFull[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = localDateKey(d);
    const foods = foodHistory[key] ?? [];
    const exercises = exerciseHistory[key] ?? [];
    const calories = foods.reduce((sum, f) => sum + f.calories, 0);
    const burned = exercises.reduce((sum, e) => sum + e.caloriesBurned, 0);
    const label = i === 0 ? '今天' : WEEK_LABELS[d.getDay()];
    const target = targetHistory[key] ?? defaultTarget;
    result.push({ day: label, dateKey: key, calories, burned, net: calories - burned, target });
  }
  return result;
}

const MEAL_KEYS = new Set<string>(['breakfast', 'lunch', 'dinner', 'snack']);

/** Per-meal calorie breakdown for a given date. */
export function getDayMealBreakdown(
  foodHistory: Record<string, FoodItem[]>,
  dateKey: string
): MealBreakdown {
  const foods = foodHistory[dateKey] ?? [];
  const bd: MealBreakdown = { breakfast: 0, lunch: 0, dinner: 0, snack: 0, total: 0 };
  for (const f of foods) {
    const mt = f.mealType as MealType;
    // Guard: unknown mealType falls into 'snack' rather than NaN
    const key = (MEAL_KEYS.has(mt) ? mt : 'snack') as keyof Omit<MealBreakdown, 'total'>;
    bd[key] += f.calories;
    bd.total += f.calories;
  }
  return bd;
}

/**
 * Returns 4 weekly buckets (oldest first, last = this week).
 * Each bucket shows average daily intake/burned for days that had food logged.
 */
export function getMonthlyWeekBuckets(
  foodHistory: Record<string, FoodItem[]>,
  exerciseHistory: Record<string, ExerciseEntry[]>,
  targetHistory: Record<string, number>,
  defaultTarget: number
): WeekBucket[] {
  const buckets: WeekBucket[] = [];
  for (let w = 3; w >= 0; w--) {
    let totalCals = 0;
    let totalBurned = 0;
    let totalTarget = 0;
    let daysLogged = 0;
    for (let d = 0; d < 7; d++) {
      const date = new Date();
      date.setDate(date.getDate() - (w * 7 + d));
      const key = localDateKey(date);
      const foods = foodHistory[key] ?? [];
      if (foods.length > 0) {
        daysLogged++;
        totalCals += foods.reduce((sum, f) => sum + f.calories, 0);
        const exercises = exerciseHistory[key] ?? [];
        totalBurned += exercises.reduce((sum, e) => sum + e.caloriesBurned, 0);
        totalTarget += targetHistory[key] ?? defaultTarget;
      }
    }
    const label = w === 0 ? '本周' : `${w}周前`;
    buckets.push({
      label,
      avgCalories: daysLogged > 0 ? Math.round(totalCals / daysLogged) : 0,
      avgBurned: daysLogged > 0 ? Math.round(totalBurned / daysLogged) : 0,
      target: daysLogged > 0 ? Math.round(totalTarget / daysLogged) : defaultTarget,
      daysLogged,
    });
  }
  return buckets;
}

// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns the last N days (from yesterday backwards) that have food logged,
 * with their total calories. Used for the journal recent-entries list.
 */
export function getRecentDays(
  history: Record<string, FoodItem[]>,
  n: number
): Array<{ dateKey: string; calories: number; items: FoodItem[] }> {
  const result = [];
  const d = new Date();
  d.setDate(d.getDate() - 1); // start from yesterday
  while (result.length < n) {
    const key = localDateKey(d);
    const items = history[key] ?? [];
    if (items.length > 0) {
      const calories = items.reduce((sum, f) => sum + f.calories, 0);
      result.push({ dateKey: key, calories, items });
    }
    d.setDate(d.getDate() - 1);
    // Safety stop: don't go back more than 365 days
    const cutoff = new Date();
    cutoff.setFullYear(cutoff.getFullYear() - 1);
    if (d < cutoff) break;
  }
  return result;
}
