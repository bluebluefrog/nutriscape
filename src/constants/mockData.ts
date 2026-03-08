import { FoodItem, MealSection, RecentFoodItem } from '@/types/food';
import { UserProfile } from '@/types/user';

export const MOCK_USER: UserProfile = {
  id: 'user-1',
  name: 'xiaoxue',
  displayName: '小雪',
  heightCm: 165,
  weightKg: 55,
  targetWeightKg: 52,
  age: 26,
  gender: 'female',
  goalType: 'lose',
  activityLevel: 'moderate',
  dailyCalorieTarget: 1800,
  dailyProteinTarget: 90,
  dailyCarbsTarget: 220,
  dailyFatTarget: 60,
  dailyWaterTargetMl: 2000,
  streakDays: 23,
  totalFoodsLogged: 186,
  memberSince: '2025-12-01T00:00:00.000Z',
  badges: [
    { id: 'b1', name: '初心者', emoji: '🌱', description: '首次记录饮食', earnedAt: '2025-12-01T00:00:00.000Z' },
    { id: 'b2', name: '坚持7天', emoji: '🔥', description: '连续记录7天', earnedAt: '2025-12-08T00:00:00.000Z' },
    { id: 'b3', name: '营养达人', emoji: '💪', description: '蛋白质达标10次', earnedAt: '2025-12-20T00:00:00.000Z' },
    { id: 'b4', name: '水分充足', emoji: '💧', description: '饮水达标7天', earnedAt: '2026-01-05T00:00:00.000Z' },
    { id: 'b5', name: '月度坚持', emoji: '🏆', description: '连续记录30天', earnedAt: '2026-01-01T00:00:00.000Z' },
  ],
  weightLog: [],
  onboardingDone: true,
};

export const MOCK_TODAY_FOODS: FoodItem[] = [
  {
    id: 'f1',
    name: '番茄鸡蛋面',
    emoji: '🍜',
    iconBg: '#FFF3E0',
    weightG: 300,
    weightLabel: '300g · 大碗',
    calories: 386,
    protein: 18,
    carbs: 62,
    fat: 8,
    loggedAt: new Date().toISOString().replace(/T\d{2}:\d{2}/, 'T07:30'),
    mealType: 'breakfast',
  },
  {
    id: 'f2',
    name: '拿铁咖啡',
    emoji: '☕',
    iconBg: '#F0EBE3',
    weightG: 240,
    weightLabel: '中杯 · 牛奶',
    calories: 100,
    protein: 4,
    carbs: 12,
    fat: 4,
    loggedAt: new Date().toISOString().replace(/T\d{2}:\d{2}/, 'T07:45'),
    mealType: 'breakfast',
  },
  {
    id: 'f3',
    name: '宫保鸡丁',
    emoji: '🍗',
    iconBg: '#FFF8E8',
    weightG: 200,
    weightLabel: '200g · 餐厅',
    calories: 368,
    protein: 26,
    carbs: 18,
    fat: 22,
    loggedAt: new Date().toISOString().replace(/T\d{2}:\d{2}/, 'T12:15'),
    mealType: 'lunch',
  },
  {
    id: 'f4',
    name: '白米饭',
    emoji: '🍚',
    iconBg: '#F5F5E8',
    weightG: 200,
    weightLabel: '200g · 1碗',
    calories: 232,
    protein: 5,
    carbs: 55,
    fat: 0.5,
    loggedAt: new Date().toISOString().replace(/T\d{2}:\d{2}/, 'T12:15'),
    mealType: 'lunch',
  },
  {
    id: 'f5',
    name: '紫菜蛋花汤',
    emoji: '🍲',
    iconBg: '#F0F5FF',
    weightG: 300,
    weightLabel: '300ml',
    calories: 102,
    protein: 8,
    carbs: 4,
    fat: 6,
    loggedAt: new Date().toISOString().replace(/T\d{2}:\d{2}/, 'T12:20'),
    mealType: 'lunch',
  },
];

export const MOCK_MEAL_SECTIONS: MealSection[] = [
  {
    type: 'breakfast',
    label: '早餐',
    time: '07:30',
    totalCalories: 486,
    items: MOCK_TODAY_FOODS.filter(f => f.mealType === 'breakfast'),
  },
  {
    type: 'lunch',
    label: '午餐',
    time: '12:15',
    totalCalories: 940,
    items: MOCK_TODAY_FOODS.filter(f => f.mealType === 'lunch'),
  },
  {
    type: 'dinner',
    label: '晚餐',
    time: '',
    totalCalories: 0,
    items: [],
  },
];

export const MOCK_WATER_ML = 1240;
export const MOCK_TOTAL_CALORIES = 1426;

export const MOCK_RECENT_FOODS: RecentFoodItem[] = [
  { id: 'r1', name: '番茄鸡蛋面', emoji: '🍜', detail: '300g · 早餐常用', calories: 386 },
  { id: 'r2', name: '希腊酸奶', emoji: '🥛', detail: '150g · 低脂', calories: 120 },
  { id: 'r3', name: '牛油果', emoji: '🥑', detail: '半个 · 约100g', calories: 160 },
  { id: 'r4', name: '全麦面包', emoji: '🍞', detail: '2片 · 约80g', calories: 140 },
  { id: 'r5', name: '水煮蛋', emoji: '🥚', detail: '1个 · 约50g', calories: 78 },
  { id: 'r6', name: '蓝莓', emoji: '🫐', detail: '100g', calories: 57 },
  { id: 'r7', name: '燕麦粥', emoji: '🥣', detail: '200ml · 原味', calories: 168 },
];

export const MOCK_SUGGESTED_FOODS: RecentFoodItem[] = [
  { id: 's1', name: '凯撒沙拉', emoji: '🥗', detail: '高蛋白 · 低碳水', calories: 245 },
  { id: 's2', name: '三文鱼刺身', emoji: '🐟', detail: '100g · 优质蛋白', calories: 208 },
];

// Weekly calorie data for dashboard chart
export const MOCK_WEEKLY_DATA = [
  { day: '周一', calories: 1680, target: 1800 },
  { day: '周二', calories: 1920, target: 1800 },
  { day: '周三', calories: 1540, target: 1800 },
  { day: '周四', calories: 1760, target: 1800 },
  { day: '周五', calories: 1880, target: 1800 },
  { day: '周六', calories: 2100, target: 1800 },
  { day: '今天', calories: 1426, target: 1800 },
];
