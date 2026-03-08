import { ExerciseDbEntry } from '@/types/exercise';

export const EXERCISE_DATABASE: ExerciseDbEntry[] = [
  // ── 有氧运动 ─────────────────────────────────────────────
  { id: 'ex-run',       name: '跑步',       category: 'cardio',      categoryLabel: '有氧运动', metValue: 8.0,  emoji: '🏃', iconBg: '#FFF0E8' },
  { id: 'ex-walk-fast', name: '快走',       category: 'cardio',      categoryLabel: '有氧运动', metValue: 3.5,  emoji: '🚶', iconBg: '#FFF0E8' },
  { id: 'ex-cycle',     name: '骑自行车',   category: 'cardio',      categoryLabel: '有氧运动', metValue: 6.0,  emoji: '🚴', iconBg: '#FFF0E8' },
  { id: 'ex-swim',      name: '游泳',       category: 'cardio',      categoryLabel: '有氧运动', metValue: 7.0,  emoji: '🏊', iconBg: '#E8F5FF' },
  { id: 'ex-jump-rope', name: '跳绳',       category: 'cardio',      categoryLabel: '有氧运动', metValue: 10.0, emoji: '🤸', iconBg: '#FFF0E8' },
  { id: 'ex-stairs',    name: '爬楼梯',     category: 'cardio',      categoryLabel: '有氧运动', metValue: 4.0,  emoji: '🪜', iconBg: '#FFF5E8' },
  { id: 'ex-elliptic',  name: '椭圆机',     category: 'cardio',      categoryLabel: '有氧运动', metValue: 5.0,  emoji: '⚙️', iconBg: '#F0EDE8' },
  { id: 'ex-aerobics',  name: '健身操',     category: 'cardio',      categoryLabel: '有氧运动', metValue: 6.0,  emoji: '💃', iconBg: '#FFF0F5' },
  { id: 'ex-hiit',      name: 'HIIT',       category: 'cardio',      categoryLabel: '有氧运动', metValue: 9.0,  emoji: '🔥', iconBg: '#FFF0E8' },

  // ── 力量训练 ─────────────────────────────────────────────
  { id: 'ex-weights',   name: '力量训练',   category: 'strength',    categoryLabel: '力量训练', metValue: 3.5,  emoji: '💪', iconBg: '#F0F5FF' },
  { id: 'ex-pushup',    name: '俯卧撑',     category: 'strength',    categoryLabel: '力量训练', metValue: 3.8,  emoji: '🤜', iconBg: '#F0F5FF' },
  { id: 'ex-squat',     name: '深蹲',       category: 'strength',    categoryLabel: '力量训练', metValue: 5.0,  emoji: '🏋️', iconBg: '#F0F5FF' },
  { id: 'ex-plank',     name: '平板支撑',   category: 'strength',    categoryLabel: '力量训练', metValue: 3.0,  emoji: '🧱', iconBg: '#F5F0FF' },
  { id: 'ex-pullup',    name: '引体向上',   category: 'strength',    categoryLabel: '力量训练', metValue: 4.0,  emoji: '🏗️', iconBg: '#F0F5FF' },
  { id: 'ex-situp',     name: '仰卧起坐',   category: 'strength',    categoryLabel: '力量训练', metValue: 3.5,  emoji: '🤸', iconBg: '#F0F5FF' },

  // ── 柔韧/放松 ─────────────────────────────────────────────
  { id: 'ex-yoga',      name: '瑜伽',       category: 'flexibility', categoryLabel: '柔韧训练', metValue: 2.5,  emoji: '🧘', iconBg: '#F0FFF0' },
  { id: 'ex-taichi',    name: '太极拳',     category: 'flexibility', categoryLabel: '柔韧训练', metValue: 3.0,  emoji: '☯️', iconBg: '#F5FFF5' },
  { id: 'ex-stretch',   name: '拉伸放松',   category: 'flexibility', categoryLabel: '柔韧训练', metValue: 2.3,  emoji: '🤸', iconBg: '#F0FFF5' },
  { id: 'ex-pilates',   name: '普拉提',     category: 'flexibility', categoryLabel: '柔韧训练', metValue: 3.0,  emoji: '🌀', iconBg: '#F0F5FF' },

  // ── 球类运动 ─────────────────────────────────────────────
  { id: 'ex-basketball',name: '篮球',       category: 'sports',      categoryLabel: '球类运动', metValue: 6.5,  emoji: '🏀', iconBg: '#FFF5E8' },
  { id: 'ex-football',  name: '足球',       category: 'sports',      categoryLabel: '球类运动', metValue: 7.0,  emoji: '⚽', iconBg: '#F0FFF0' },
  { id: 'ex-badminton', name: '羽毛球',     category: 'sports',      categoryLabel: '球类运动', metValue: 4.5,  emoji: '🏸', iconBg: '#FFF5E8' },
  { id: 'ex-pingpong',  name: '乒乓球',     category: 'sports',      categoryLabel: '球类运动', metValue: 4.0,  emoji: '🏓', iconBg: '#FFF5F5' },
  { id: 'ex-tennis',    name: '网球',       category: 'sports',      categoryLabel: '球类运动', metValue: 7.3,  emoji: '🎾', iconBg: '#FFFAE8' },
  { id: 'ex-volleyball',name: '排球',       category: 'sports',      categoryLabel: '球类运动', metValue: 4.0,  emoji: '🏐', iconBg: '#E8F5FF' },

  // ── 日常活动 ─────────────────────────────────────────────
  { id: 'ex-walk',      name: '散步',       category: 'daily',       categoryLabel: '日常活动', metValue: 2.5,  emoji: '🦶', iconBg: '#F5F5F0' },
  { id: 'ex-housework', name: '家务劳动',   category: 'daily',       categoryLabel: '日常活动', metValue: 2.5,  emoji: '🏠', iconBg: '#FFF8F0' },
  { id: 'ex-garden',    name: '园艺',       category: 'daily',       categoryLabel: '日常活动', metValue: 3.5,  emoji: '🌱', iconBg: '#F0FFF0' },
  { id: 'ex-dance',     name: '跳舞',       category: 'daily',       categoryLabel: '日常活动', metValue: 4.5,  emoji: '🕺', iconBg: '#FFF0F5' },
  { id: 'ex-hike',      name: '爬山',       category: 'daily',       categoryLabel: '日常活动', metValue: 5.3,  emoji: '⛰️', iconBg: '#F0F5E8' },
];

// MET 公式：calories = MET × weightKg × (durationMinutes / 60)
export function calcCaloriesBurned(metValue: number, weightKg: number, durationMinutes: number): number {
  return Math.round(metValue * weightKg * (durationMinutes / 60));
}
