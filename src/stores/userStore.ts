import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '@/utils/mmkvStorage';
import { UserProfile, Badge, WeightEntry } from '@/types/user';
import { localDateKey } from '@/utils/time';

const STREAK_BADGE_DEFS: Array<Omit<Badge, 'earnedAt'> & { days: number }> = [
  { days: 1,  id: 'streak-1',  name: '初心者',  emoji: '🌱', description: '首次记录饮食' },
  { days: 7,  id: 'streak-7',  name: '坚持7天', emoji: '🔥', description: '连续记录7天' },
  { days: 14, id: 'streak-14', name: '坚持2周', emoji: '⚡', description: '连续记录14天' },
  { days: 30, id: 'streak-30', name: '月度坚持', emoji: '🏆', description: '连续记录30天' },
];

const EMPTY_PROFILE: UserProfile = {
  id: '',
  name: '',
  displayName: '',
  heightCm: 170,
  weightKg: 65,
  targetWeightKg: 65,
  age: 25,
  gender: 'female',
  goalType: 'maintain',
  activityLevel: 'moderate',
  dailyCalorieTarget: 2000,
  dailyProteinTarget: 100,
  dailyCarbsTarget: 250,
  dailyFatTarget: 67,
  dailyWaterTargetMl: 2000,
  streakDays: 0,
  totalFoodsLogged: 0,
  memberSince: new Date().toISOString(),
  badges: [],
  onboardingDone: false,
  weightLog: [],
};

interface UserState {
  profile: UserProfile;
  waterMl: number;
  // dateKey → mood emoji (e.g. "2025-03-08" → "😊")
  moodLog: Record<string, string>;
  /** Whether biometric / passcode privacy lock is active */
  isAuthEnabled: boolean;
  setProfile: (profile: Partial<UserProfile>) => void;
  addWater: (ml: number) => void;
  reduceWater: (ml: number) => void;
  syncStreakAndBadges: (streak: number) => void;
  logWeight: (kg: number) => void;
  setMood: (dateKey: string, emoji: string) => void;
  setAuthEnabled: (enabled: boolean) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      profile: EMPTY_PROFILE,
      waterMl: 0,
      moodLog: {},
      isAuthEnabled: false,

      setProfile: (update) =>
        set((s) => ({ profile: { ...s.profile, ...update } })),

      addWater: (ml) => set((s) => ({ waterMl: s.waterMl + ml })),

      reduceWater: (ml) => set((s) => ({ waterMl: Math.max(0, s.waterMl - ml) })),

      syncStreakAndBadges: (streak) =>
        set((s) => {
          const existing = new Set(s.profile.badges.map((b) => b.id));
          const newBadges = [...s.profile.badges];
          for (const def of STREAK_BADGE_DEFS) {
            if (streak >= def.days && !existing.has(def.id)) {
              newBadges.push({
                id: def.id,
                name: def.name,
                emoji: def.emoji,
                description: def.description,
                earnedAt: new Date().toISOString(),
              });
            }
          }
          return { profile: { ...s.profile, streakDays: streak, badges: newBadges } };
        }),

      setMood: (dateKey, emoji) =>
        set((s) => ({ moodLog: { ...s.moodLog, [dateKey]: emoji } })),

      setAuthEnabled: (enabled) => set({ isAuthEnabled: enabled }),

      logWeight: (kg: number) => {
        const today = localDateKey();
        const existing = get().profile.weightLog ?? [];
        // Replace today's entry if already logged, otherwise append
        const filtered = existing.filter((e) => e.date !== today);
        const entry: WeightEntry = { date: today, weightKg: kg, loggedAt: new Date().toISOString() };
        const newLog = [...filtered, entry].sort((a, b) => a.date.localeCompare(b.date));
        set((s) => ({
          profile: { ...s.profile, weightKg: kg, weightLog: newLog },
        }));
      },
    }),
    {
      name: 'nutriscape-user',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
