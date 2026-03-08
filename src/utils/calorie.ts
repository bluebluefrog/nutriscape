/** Calculate SVG ring strokeDashoffset for a given percentage (0–1). */
export function ringOffset(percentage: number, circumference: number): number {
  const clamped = Math.max(0, Math.min(1, percentage));
  return circumference * (1 - clamped);
}

/** Format calorie number with comma separator (e.g. 1426 → "1,426"). */
export function formatCalories(cal: number): string {
  return cal.toLocaleString('zh-CN');
}

/** Remaining calories (target - consumed), clamped at 0 for display. */
export function remainingCalories(consumed: number, target: number): number {
  return Math.max(0, target - consumed);
}

/** Excess calories when consumed > target, else 0. */
export function excessCalories(consumed: number, target: number): number {
  return Math.max(0, consumed - target);
}

/** Progress percentage, capped at 1. */
export function calorieProgress(consumed: number, target: number): number {
  return Math.min(1, consumed / target);
}
