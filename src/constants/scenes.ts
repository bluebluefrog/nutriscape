import { TimeOfDay } from '@/types/scene';

export interface SceneConfig {
  timeOfDay: TimeOfDay;
  label: string;
  gradientColors: string[];
  gradientStart: { x: number; y: number };
  gradientEnd: { x: number; y: number };
  greeting: string;
  showSun: boolean;
  showMoon: boolean;
  statusBarStyle: 'light' | 'dark';
}

export const SCENES: Record<TimeOfDay, SceneConfig> = {
  dawn: {
    timeOfDay: 'dawn',
    label: '清晨',
    gradientColors: ['#FFF4E0', '#FFD4A0', '#FFAA70', '#FF8C50'],
    gradientStart: { x: 0.2, y: 0 },
    gradientEnd: { x: 0.8, y: 1 },
    greeting: '清晨好',
    showSun: true,
    showMoon: false,
    statusBarStyle: 'dark',
  },
  morning: {
    timeOfDay: 'morning',
    label: '上午',
    gradientColors: ['#FFE0B0', '#FFB347', '#FF8C69', '#C97B5A'],
    gradientStart: { x: 0.2, y: 0 },
    gradientEnd: { x: 0.8, y: 1 },
    greeting: '早上好',
    showSun: true,
    showMoon: false,
    statusBarStyle: 'light',
  },
  noon: {
    timeOfDay: 'noon',
    label: '午间',
    gradientColors: ['#B8D9F5', '#7BB8E8', '#4A90D9', '#2E6FA8'],
    gradientStart: { x: 0.2, y: 0 },
    gradientEnd: { x: 0.8, y: 1 },
    greeting: '午安',
    showSun: true,
    showMoon: false,
    statusBarStyle: 'light',
  },
  afternoon: {
    timeOfDay: 'afternoon',
    label: '下午',
    gradientColors: ['#FFD194', '#E8A87C', '#D4765A', '#A85550'],
    gradientStart: { x: 0.2, y: 0 },
    gradientEnd: { x: 0.8, y: 1 },
    greeting: '下午好',
    showSun: true,
    showMoon: false,
    statusBarStyle: 'light',
  },
  evening: {
    timeOfDay: 'evening',
    label: '傍晚',
    gradientColors: ['#F5C27A', '#E8956A', '#D4645A', '#8B3A5A'],
    gradientStart: { x: 0.2, y: 0 },
    gradientEnd: { x: 0.8, y: 1 },
    greeting: '傍晚好',
    showSun: false,
    showMoon: false,
    statusBarStyle: 'light',
  },
  night: {
    timeOfDay: 'night',
    label: '夜间',
    gradientColors: ['#2D1B4E', '#1A2744', '#0D1B3E', '#05101E'],
    gradientStart: { x: 0.2, y: 0 },
    gradientEnd: { x: 0.8, y: 1 },
    greeting: '晚上好',
    showSun: false,
    showMoon: true,
    statusBarStyle: 'light',
  },
};

export function getTimeOfDay(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 7) return 'dawn';
  if (hour >= 7 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 14) return 'noon';
  if (hour >= 14 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 21) return 'evening';
  return 'night';
}
