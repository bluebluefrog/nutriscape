import React, { useEffect } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import SceneBackground from '@/components/scene/SceneBackground';
import CalorieRingCard from '@/components/calorie/CalorieRingCard';
import WaterTracker from '@/components/water/WaterTracker';
import MealSectionView from '@/components/food/MealSectionView';
import Toast from '@/components/ui/Toast';
import { useFoodStore } from '@/stores/foodStore';
import { useUserStore } from '@/stores/userStore';
import { useNutritionStore } from '@/stores/nutritionStore';
import { useUIStore } from '@/stores/uiStore';
import { useExerciseStore } from '@/stores/exerciseStore';
import { sumMacros } from '@/utils/nutrition';
import { getCurrentTimeOfDay } from '@/utils/time';
import { SCENES } from '@/constants/scenes';
import { Colors, Radius, Shadow, TAB_BAR_HEIGHT } from '@/constants/tokens';
import { ExerciseEntry } from '@/types/exercise';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { getTodayFoods, getMealSections, removeFood } = useFoodStore();
  const { profile, waterMl, addWater, reduceWater } = useUserStore();
  const { targets } = useNutritionStore();
  const { timeOfDay, setTimeOfDay, toasts, showToast } = useUIStore();
  const { getTodayExercises, getTotalBurned, removeExercise } = useExerciseStore();

  const macros = sumMacros(getTodayFoods());
  const mealSections = getMealSections();
  const scene = SCENES[timeOfDay];
  const todayExercises = getTodayExercises();
  const totalBurned = getTotalBurned();

  // Update time of day every minute
  useEffect(() => {
    setTimeOfDay(getCurrentTimeOfDay());
    const interval = setInterval(() => {
      setTimeOfDay(getCurrentTimeOfDay());
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.root}>
      {/* Single ScrollView — scene header scrolls with content */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Scene header (height: 320) — now part of scroll flow */}
        <SceneBackground timeOfDay={timeOfDay}>
          <View style={[styles.sceneContent, { paddingTop: insets.top + 8 }]}>
            <View style={styles.statusRow}>
              <Text style={styles.timeText}>
                {new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })}
              </Text>
            </View>
            <Text style={styles.greeting}>{scene.greeting}</Text>
            <Text style={styles.greetingName}>{profile.displayName}，今天状态不错</Text>
            <CalorieRingCard
              consumed={macros.calories}
              target={targets.calories}
              protein={Math.round(macros.protein)}
              carbs={Math.round(macros.carbs)}
              fat={Math.round(macros.fat)}
              burned={totalBurned}
            />
          </View>
        </SceneBackground>

        {/* Content cards */}
        <View style={styles.scrollContent}>
          <WaterTracker
            currentMl={waterMl}
            targetMl={targets.waterMl}
            onAdd={(ml) => {
              addWater(ml);
              showToast(`+${ml}ml 已记录`);
            }}
            onReduce={(ml) => {
              reduceWater(ml);
              showToast(`-${ml}ml 已撤销`);
            }}
          />

          {/* Exercise section */}
          <ExerciseSection
            exercises={todayExercises}
            totalBurned={totalBurned}
            onAdd={() => router.push('/add-exercise')}
            onRemove={(id) => {
              removeExercise(id);
              showToast('运动记录已删除');
            }}
          />

          {mealSections.map((section) => (
            <MealSectionView
              key={section.type}
              section={section}
              onAddFood={() => router.push('/add-food')}
              onFoodPress={() => showToast('查看食物详情')}
              onRemoveFood={(id) => {
                removeFood(id);
                showToast('食物记录已删除');
              }}
            />
          ))}
        </View>
      </ScrollView>

      {/* Toast overlay */}
      {toasts.map((t) => (
        <Toast
          key={t.id}
          message={t.message}
          onDismiss={() => useUIStore.getState().dismissToast(t.id)}
        />
      ))}
    </View>
  );
}

// ─── Exercise Section ─────────────────────────────────────────────────────────
function ExerciseSection({
  exercises, totalBurned, onAdd, onRemove,
}: {
  exercises: ExerciseEntry[];
  totalBurned: number;
  onAdd: () => void;
  onRemove: (id: string) => void;
}) {
  return (
    <View style={ex.card}>
      {/* Header row */}
      <View style={ex.headerRow}>
        <View style={ex.headerLeft}>
          <Text style={ex.title}>今日运动</Text>
          {totalBurned > 0 && (
            <View style={ex.burnedBadge}>
              <Text style={ex.burnedText}>消耗 {totalBurned} 大卡</Text>
            </View>
          )}
        </View>
        <Pressable style={ex.addBtn} onPress={onAdd}>
          <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
            <Path d="M12 5v14M5 12h14" stroke={Colors.morandiGreen} strokeWidth={2.5} strokeLinecap="round" />
          </Svg>
          <Text style={ex.addText}>记录运动</Text>
        </Pressable>
      </View>

      {exercises.length === 0 ? (
        <Pressable style={ex.emptyRow} onPress={onAdd}>
          <Text style={ex.emptyEmoji}>🏃</Text>
          <Text style={ex.emptyText}>点击记录今日运动，消耗更多热量</Text>
        </Pressable>
      ) : (
        exercises.map((entry) => (
          <View key={entry.id} style={ex.entryRow}>
            <View style={[ex.entryIcon, { backgroundColor: '#F0FFF0' }]}>
              <Text style={ex.entryEmoji}>{entry.emoji}</Text>
            </View>
            <View style={ex.entryInfo}>
              <Text style={ex.entryName}>{entry.name}</Text>
              <Text style={ex.entryMeta}>{entry.durationMinutes} 分钟 · {entry.categoryLabel}</Text>
            </View>
            <View style={ex.entryRight}>
              <Text style={ex.entryCal}>-{entry.caloriesBurned}</Text>
              <Text style={ex.entryCalUnit}>千卡</Text>
            </View>
            <Pressable style={ex.removeBtn} onPress={() => onRemove(entry.id)}>
              <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                <Path d="M18 6L6 18M6 6l12 12" stroke={Colors.textLight} strokeWidth={2} strokeLinecap="round" />
              </Svg>
            </Pressable>
          </View>
        ))
      )}
    </View>
  );
}

const ex = StyleSheet.create({
  card: {
    backgroundColor: Colors.white, borderRadius: Radius.lg, padding: 16,
    marginBottom: 16, ...Shadow.card,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  burnedBadge: { backgroundColor: '#E8F8EC', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  burnedText: { fontSize: 11, color: Colors.morandiGreen, fontWeight: '600' },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#F0FFF0', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5,
  },
  addText: { fontSize: 12, color: Colors.morandiGreen, fontWeight: '600' },
  emptyRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.warmWhite, borderRadius: Radius.md,
    padding: 14, borderWidth: 1.5, borderColor: '#E8F5E8', borderStyle: 'dashed',
  },
  emptyEmoji: { fontSize: 20 },
  emptyText: { fontSize: 13, color: Colors.textLight, flex: 1 },
  entryRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#F0EDE8' },
  entryIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  entryEmoji: { fontSize: 20 },
  entryInfo: { flex: 1 },
  entryName: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  entryMeta: { fontSize: 11, color: Colors.textLight, marginTop: 1 },
  entryRight: { alignItems: 'flex-end' },
  entryCal: { fontSize: 15, fontWeight: '700', color: Colors.morandiGreen },
  entryCalUnit: { fontSize: 10, color: Colors.textLight },
  removeBtn: { padding: 4 },
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.warmWhite },
  sceneContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    paddingTop: 12,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 60,
  },
  timeText: { fontSize: 15, fontWeight: '700', color: 'rgba(255,255,255,0.95)' },
  greeting: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 4,
  },
  greetingName: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 16,
  },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, paddingTop: 16 },
});
