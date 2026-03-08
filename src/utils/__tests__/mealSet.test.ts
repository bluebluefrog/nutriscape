/**
 * Unit tests for mealSetUtils.ts
 *
 * No Expo / AsyncStorage runtime needed — mealSetUtils is pure TS.
 * The @/types/* imports resolve via tsconfig.jest.json paths.
 */

import { mealSetToFoodItems, buildMealSetItem } from '../mealSetUtils';
import { MealSet } from '../../types/mealSet';

// ─── Mock fixture ───────────────────────────────────────────────────────────────

const MOCK_SET: MealSet = {
  id: 'mealset_1000000',
  name: '能量早餐',
  emoji: '☀️',
  totalCalories: 510,
  totalProtein: 28.0,
  totalCarbs: 52.0,
  totalFat: 18.5,
  createdAt: '2026-03-08T08:00:00.000Z',
  items: [
    {
      foodName: '全麦吐司',
      foodEmoji: '🍞',
      calories: 180,
      protein: 7.0,
      carbs: 32.0,
      fat: 3.0,
      weightG: 80,
      weightLabel: '80g',
    },
    {
      foodName: '牛油果',
      foodEmoji: '🥑',
      calories: 160,
      protein: 2.0,
      carbs: 8.0,
      fat: 14.5,
      weightG: 100,
      weightLabel: '100g',
    },
    {
      foodName: '水煮蛋',
      foodEmoji: '🥚',
      calories: 170,
      protein: 19.0,
      carbs: 12.0,
      fat: 1.0,
      weightG: 200,
      weightLabel: '200g',
    },
  ],
};

// ─── mealSetToFoodItems ─────────────────────────────────────────────────────────

describe('mealSetToFoodItems', () => {
  const DATE_KEY = '2026-03-08';

  test('returns one FoodItem per MealSetItem', () => {
    const result = mealSetToFoodItems(MOCK_SET, 'breakfast', DATE_KEY);
    expect(result).toHaveLength(3);
  });

  test('each FoodItem id starts with "custom_" prefix', () => {
    const result = mealSetToFoodItems(MOCK_SET, 'breakfast', DATE_KEY);
    result.forEach((item) => {
      expect(item.id).toMatch(/^custom_/);
    });
  });

  test('all generated IDs are unique (no collision within the set)', () => {
    const result = mealSetToFoodItems(MOCK_SET, 'breakfast', DATE_KEY);
    const ids = result.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('id encodes the source set id for traceability', () => {
    const result = mealSetToFoodItems(MOCK_SET, 'lunch', DATE_KEY);
    result.forEach((item) => {
      expect(item.id).toContain(MOCK_SET.id);
    });
  });

  test('nutritional values are copied exactly from snapshot', () => {
    const result = mealSetToFoodItems(MOCK_SET, 'breakfast', DATE_KEY);
    expect(result[0].calories).toBe(180);
    expect(result[0].protein).toBe(7.0);
    expect(result[0].carbs).toBe(32.0);
    expect(result[0].fat).toBe(3.0);
    expect(result[1].calories).toBe(160);
    expect(result[2].calories).toBe(170);
  });

  test('weightLabel is preserved from snapshot', () => {
    const result = mealSetToFoodItems(MOCK_SET, 'dinner', DATE_KEY);
    expect(result[0].weightLabel).toBe('80g');
    expect(result[1].weightLabel).toBe('100g');
    expect(result[2].weightLabel).toBe('200g');
  });

  test('mealType is applied uniformly to all items', () => {
    const result = mealSetToFoodItems(MOCK_SET, 'snack', DATE_KEY);
    result.forEach((item) => {
      expect(item.mealType).toBe('snack');
    });
  });

  test('iconBg is always the custom food default (#F0EDFF)', () => {
    const result = mealSetToFoodItems(MOCK_SET, 'breakfast', DATE_KEY);
    result.forEach((item) => {
      expect(item.iconBg).toBe('#F0EDFF');
    });
  });

  test('handles empty item list gracefully', () => {
    const emptySet: MealSet = { ...MOCK_SET, items: [], totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 };
    const result = mealSetToFoodItems(emptySet, 'breakfast', DATE_KEY);
    expect(result).toHaveLength(0);
  });
});

// ─── buildMealSetItem ──────────────────────────────────────────────────────────

describe('buildMealSetItem', () => {
  test('rounds calories to integer', () => {
    const item = buildMealSetItem('测试食物', '🍎', 123.7, 5.1, 20.3, 4.8, 150);
    expect(item.calories).toBe(124);
  });

  test('rounds macros to one decimal place', () => {
    const item = buildMealSetItem('测试食物', '🍎', 200, 5.123, 20.456, 4.789, 100);
    expect(item.protein).toBe(5.1);
    expect(item.carbs).toBe(20.5);
    expect(item.fat).toBe(4.8);
  });

  test('auto-generates weightLabel from weightG', () => {
    const item = buildMealSetItem('饼干', '🍪', 250, 3, 40, 10, 75);
    expect(item.weightLabel).toBe('75g');
    expect(item.weightG).toBe(75);
  });

  test('name and emoji are stored verbatim', () => {
    const item = buildMealSetItem('澳洲大肉派', '🥧', 600, 25, 50, 30, 300);
    expect(item.foodName).toBe('澳洲大肉派');
    expect(item.foodEmoji).toBe('🥧');
  });
});
