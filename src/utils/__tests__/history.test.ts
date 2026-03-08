/**
 * Unit tests for src/utils/history.ts
 *
 * Strategy:
 * - Mock @/utils/time (date-fns / Expo-free) with a plain local-date formatter
 * - Build history dictionaries with keys relative to today's local date
 */

// Mock @/utils/time BEFORE importing history.ts to avoid Expo/date-fns runtime
jest.mock('../../utils/time', () => ({
  localDateKey: (d?: Date): string => {
    const date = d ?? new Date();
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  },
}));

import { computeStreak, getRecentDays, getDayMealBreakdown } from '../history';
import { FoodItem } from '../../types/food';

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Returns a YYYY-MM-DD local date key, offset by `daysAgo` from today. */
function keyDaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

/** Creates a minimal FoodItem with the given calories. */
function makeFoodItem(calories: number, mealType: FoodItem['mealType'] = 'lunch'): FoodItem {
  return {
    id: `test-${Math.random()}`,
    name: 'Test Food',
    emoji: '🍽️',
    iconBg: '#FFF',
    weightG: 100,
    weightLabel: '100g',
    calories,
    protein: 10,
    carbs: 20,
    fat: 5,
    loggedAt: new Date().toISOString(),
    mealType,
  };
}

// ─── computeStreak ────────────────────────────────────────────────────────────

describe('computeStreak', () => {
  test('returns 0 when history is empty', () => {
    expect(computeStreak({})).toBe(0);
  });

  test('returns 0 when today has an empty array []', () => {
    // Empty array must be treated as "no data" (not a streak day)
    const history = { [keyDaysAgo(0)]: [] };
    expect(computeStreak(history)).toBe(0);
  });

  test('returns 1 when only today has data', () => {
    const history = { [keyDaysAgo(0)]: [makeFoodItem(500)] };
    expect(computeStreak(history)).toBe(1);
  });

  test('returns 3 for 3 consecutive days ending today', () => {
    const history = {
      [keyDaysAgo(0)]: [makeFoodItem(500)],
      [keyDaysAgo(1)]: [makeFoodItem(600)],
      [keyDaysAgo(2)]: [makeFoodItem(700)],
    };
    expect(computeStreak(history)).toBe(3);
  });

  test('streak breaks on a gap day — does NOT count isolated past records', () => {
    // User logged today and 2 days ago but missed yesterday → streak = 1
    const history = {
      [keyDaysAgo(0)]: [makeFoodItem(500)],
      // keyDaysAgo(1) missing — gap!
      [keyDaysAgo(2)]: [makeFoodItem(700)],
    };
    expect(computeStreak(history)).toBe(1);
  });

  test('backdating data to 7 days ago does NOT inflate streak when days in-between are empty', () => {
    // Edge case: user on day 8 retroactively adds data for day 1
    // Days 2-7 are empty → streak from today = 1 (only today has data)
    const history = {
      [keyDaysAgo(0)]: [makeFoodItem(500)],  // today
      [keyDaysAgo(7)]: [makeFoodItem(600)],  // backdated entry
    };
    expect(computeStreak(history)).toBe(1);
  });

  test('returns 0 when only yesterday has data (today is missing)', () => {
    // Streak must START from today — if today is empty, streak = 0
    const history = {
      [keyDaysAgo(1)]: [makeFoodItem(500)],
    };
    expect(computeStreak(history)).toBe(0);
  });

  test('multiple items on same day count as one streak day', () => {
    const history = {
      [keyDaysAgo(0)]: [makeFoodItem(300), makeFoodItem(400), makeFoodItem(200)],
      [keyDaysAgo(1)]: [makeFoodItem(600)],
    };
    expect(computeStreak(history)).toBe(2);
  });
});

// ─── getDayMealBreakdown ──────────────────────────────────────────────────────

describe('getDayMealBreakdown', () => {
  test('returns all zeros for an empty history key', () => {
    const result = getDayMealBreakdown({}, '2025-03-01');
    expect(result).toEqual({ breakfast: 0, lunch: 0, dinner: 0, snack: 0, total: 0 });
  });

  test('returns all zeros for a key with an empty array []', () => {
    // Critical: reduce on empty array with initial value must return 0, not NaN
    const result = getDayMealBreakdown({ '2025-03-01': [] }, '2025-03-01');
    expect(result.total).toBe(0);
    expect(result.total).not.toBeNaN();
  });

  test('correctly sums calories by meal type', () => {
    const items: FoodItem[] = [
      makeFoodItem(300, 'breakfast'),
      makeFoodItem(500, 'lunch'),
      makeFoodItem(400, 'dinner'),
      makeFoodItem(200, 'snack'),
    ];
    const result = getDayMealBreakdown({ '2025-03-01': items }, '2025-03-01');
    expect(result.breakfast).toBe(300);
    expect(result.lunch).toBe(500);
    expect(result.dinner).toBe(400);
    expect(result.snack).toBe(200);
    expect(result.total).toBe(1400);
  });

  test('multiple items in same meal accumulate correctly', () => {
    const items: FoodItem[] = [
      makeFoodItem(200, 'breakfast'),
      makeFoodItem(150, 'breakfast'),
      makeFoodItem(500, 'lunch'),
    ];
    const result = getDayMealBreakdown({ '2025-03-01': items }, '2025-03-01');
    expect(result.breakfast).toBe(350);
    expect(result.lunch).toBe(500);
    expect(result.total).toBe(850);
  });

  test('unknown mealType falls into snack bucket (no NaN or crash)', () => {
    const item = { ...makeFoodItem(100), mealType: 'unknown_meal' as FoodItem['mealType'] };
    const result = getDayMealBreakdown({ '2025-03-08': [item] }, '2025-03-08');
    expect(result.snack).toBe(100);
    expect(result.total).toBe(100);
    expect(result.total).not.toBeNaN();
  });
});

// ─── getRecentDays ────────────────────────────────────────────────────────────

describe('getRecentDays', () => {
  test('returns empty array when history is empty', () => {
    expect(getRecentDays({}, 3)).toEqual([]);
  });

  test('does NOT include today (starts from yesterday)', () => {
    const history = {
      [keyDaysAgo(0)]: [makeFoodItem(500)],  // today — should be excluded
      [keyDaysAgo(1)]: [makeFoodItem(600)],  // yesterday — included
    };
    const result = getRecentDays(history, 3);
    expect(result).toHaveLength(1);
    expect(result[0].dateKey).toBe(keyDaysAgo(1));
  });

  test('skips days with empty arrays', () => {
    const history = {
      [keyDaysAgo(1)]: [],                   // empty array — skip
      [keyDaysAgo(2)]: [makeFoodItem(700)],  // has data
    };
    const result = getRecentDays(history, 3);
    expect(result).toHaveLength(1);
    expect(result[0].dateKey).toBe(keyDaysAgo(2));
  });

  test('calorie total is correct for multi-item days', () => {
    const history = {
      [keyDaysAgo(1)]: [makeFoodItem(300), makeFoodItem(200), makeFoodItem(400)],
    };
    const result = getRecentDays(history, 1);
    expect(result[0].calories).toBe(900);
    expect(result[0].calories).not.toBeNaN();
  });

  test('returns at most n entries', () => {
    const history = {
      [keyDaysAgo(1)]: [makeFoodItem(500)],
      [keyDaysAgo(2)]: [makeFoodItem(500)],
      [keyDaysAgo(3)]: [makeFoodItem(500)],
      [keyDaysAgo(4)]: [makeFoodItem(500)],
    };
    const result = getRecentDays(history, 2);
    expect(result).toHaveLength(2);
  });
});
