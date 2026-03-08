import React, { useState } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TabSelector, { TabKey } from '@/components/ui/TabSelector';
import RingProgress from '@/components/calorie/RingProgress';
import { useFoodStore } from '@/stores/foodStore';
import { useNutritionStore } from '@/stores/nutritionStore';
import { useExerciseStore } from '@/stores/exerciseStore';
import { sumMacros } from '@/utils/nutrition';
import { calorieProgress, formatCalories } from '@/utils/calorie';
import { Colors, Radius, Shadow, TAB_BAR_HEIGHT } from '@/constants/tokens';
import {
  getWeeklyCaloriesWithBurned,
  getDayMealBreakdown,
  getMonthlyWeekBuckets,
  DayCalorieDataFull,
  MealBreakdown,
  WeekBucket,
} from '@/utils/history';
import { todayDateLabel, localDateKey } from '@/utils/time';

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabKey>('day');
  const { getTodayFoods, history: foodHistory, targetHistory } = useFoodStore();
  const { history: exerciseHistory, getTotalBurned } = useExerciseStore();
  const { targets } = useNutritionStore();

  const macros = sumMacros(getTodayFoods());
  const todayBurned = getTotalBurned();
  const mealBreakdown = getDayMealBreakdown(foodHistory, localDateKey());
  const weeklyData = getWeeklyCaloriesWithBurned(foodHistory, exerciseHistory, targetHistory, targets.calories);
  const monthlyData = getMonthlyWeekBuckets(foodHistory, exerciseHistory, targetHistory, targets.calories);

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 16, paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 20 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.headerTitle}>营养数据</Text>
      <Text style={styles.headerSub}>
        {tab === 'day' ? `今日 · ${todayDateLabel()}` : tab === 'week' ? '近7天热量收支' : '近4周趋势'}
      </Text>

      <TabSelector value={tab} onChange={setTab} />

      {tab === 'day' && (
        <>
          {/* Ring + macros */}
          <View style={styles.ringCard}>
            <View style={styles.bigRingContainer}>
              <RingProgress
                size={110}
                strokeWidth={10}
                progress={calorieProgress(macros.calories, targets.calories)}
              />
              <View style={styles.bigRingCenter}>
                <Text style={styles.bigRingVal}>{formatCalories(macros.calories)}</Text>
                <Text style={styles.bigRingLbl}>今日摄入</Text>
              </View>
            </View>

            <View style={styles.macrosRow}>
              <MacroItem label="蛋白质" value={macros.protein} target={targets.protein} color={Colors.morandiGreen} unit="g" />
              <MacroItem label="碳水" value={macros.carbs} target={targets.carbs} color={Colors.morandiApricot} unit="g" />
              <MacroItem label="脂肪" value={macros.fat} target={targets.fat} color={Colors.morandiRose} unit="g" />
            </View>

            {/* Net row */}
            {todayBurned > 0 && (
              <View style={styles.netRow}>
                <NetChip label="消耗" value={todayBurned} color={Colors.morandiRose} />
                <Text style={styles.netEquals}>=</Text>
                <NetChip label="净摄入" value={macros.calories - todayBurned} color={Colors.morandiBlue} />
              </View>
            )}
          </View>

          {/* Meal breakdown */}
          {mealBreakdown.total > 0 && (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>餐次热量来源</Text>
              <MealSourceBar breakdown={mealBreakdown} />
            </View>
          )}

          {/* Nutrition ratio */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>三大营养素占比</Text>
            <NutritionBreakdown protein={macros.protein} carbs={macros.carbs} fat={macros.fat} />
          </View>
        </>
      )}

      {tab === 'week' && (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>7天热量收支</Text>
          <WeeklyDualChart data={weeklyData} />
          <WeeklyLegend />
        </View>
      )}

      {tab === 'month' && (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>近4周日均热量</Text>
          <MonthlyChart data={monthlyData} />
        </View>
      )}
    </ScrollView>
  );
}

// ─── MacroItem ────────────────────────────────────────────────────────────────

function MacroItem({
  label, value, target, color, unit,
}: { label: string; value: number; target: number; color: string; unit: string }) {
  return (
    <View style={styles.macroItem}>
      <RingProgress size={52} strokeWidth={5} progress={Math.min(1, value / target)} strokeColor={color} gradientId={`macro-${label}`} />
      <Text style={[styles.macroVal, { color }]}>{Math.round(value)}{unit}</Text>
      <Text style={styles.macroLabel}>{label}</Text>
    </View>
  );
}

// ─── NetChip ──────────────────────────────────────────────────────────────────

function NetChip({ label, value, color }: { label: string; value: number; color: string }) {
  const isDeficit = value < 0;
  // Deficit (burned > intake) is shown in green as a positive signal
  const displayColor = isDeficit ? Colors.morandiGreen : color;
  const prefix = isDeficit ? '-' : '';
  return (
    <View style={styles.netChip}>
      <Text style={[styles.netChipVal, { color: displayColor }]}>
        {prefix}{formatCalories(Math.abs(value))}
      </Text>
      <Text style={styles.netChipLbl}>{isDeficit ? '热量赤字' : label}</Text>
    </View>
  );
}

// ─── MealSourceBar ────────────────────────────────────────────────────────────

const MEAL_META = [
  { key: 'breakfast' as const, label: '早餐', color: Colors.morandiGreen },
  { key: 'lunch' as const, label: '午餐', color: Colors.morandiApricot },
  { key: 'dinner' as const, label: '晚餐', color: Colors.morandiBlue },
  { key: 'snack' as const, label: '加餐', color: Colors.morandiRose },
];

function MealSourceBar({ breakdown }: { breakdown: MealBreakdown }) {
  const { total } = breakdown;
  return (
    <View>
      <View style={styles.mealBar}>
        {MEAL_META.map(({ key, color }) => {
          const pct = total > 0 ? breakdown[key] / total : 0;
          if (pct === 0) return null;
          return (
            <View key={key} style={[styles.mealBarSeg, { flex: pct, backgroundColor: color }]} />
          );
        })}
      </View>
      <View style={styles.mealLegendRow}>
        {MEAL_META.map(({ key, label, color }) => {
          const cal = breakdown[key];
          if (cal === 0) return null;
          const pct = Math.round((cal / total) * 100);
          return (
            <View key={key} style={styles.mealLegendItem}>
              <View style={[styles.legendDot, { backgroundColor: color }]} />
              <Text style={styles.mealLegendLabel}>{label}</Text>
              <Text style={[styles.mealLegendPct, { color }]}>{pct}%</Text>
              <Text style={styles.mealLegendCal}>{Math.round(cal)}kcal</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

// ─── WeeklyDualChart ──────────────────────────────────────────────────────────

function WeeklyDualChart({ data }: { data: DayCalorieDataFull[] }) {
  const maxVal = Math.max(...data.map((d) => Math.max(d.calories, d.target)), 1);

  return (
    <View style={styles.chartRow}>
      {data.map((d) => {
        const intakeH = (d.calories / maxVal) * 90;
        const burnedH = (d.burned / maxVal) * 90;
        const isToday = d.day === '今天';
        return (
          <View key={d.dateKey} style={styles.chartBar}>
            {/* intake value label */}
            <Text style={styles.chartCalLabel}>
              {d.calories > 0 ? `${(Math.round(d.calories / 100) / 10).toFixed(1)}k` : ''}
            </Text>
            <View style={styles.chartBarGroup}>
              {/* Intake bar */}
              <View style={[styles.chartBarSlot, { height: 90 }]}>
                <View
                  style={[
                    styles.chartBarFill,
                    {
                      height: intakeH,
                      backgroundColor: isToday ? Colors.morandiApricot : Colors.morandiSage,
                      opacity: isToday ? 1 : 0.65,
                    },
                  ]}
                />
              </View>
              {/* Burned bar */}
              <View style={[styles.chartBarSlot, { height: 90 }]}>
                {d.burned > 0 && (
                  <View
                    style={[
                      styles.chartBarFill,
                      { height: burnedH, backgroundColor: Colors.morandiRose, opacity: 0.8 },
                    ]}
                  />
                )}
              </View>
            </View>
            <Text style={[styles.chartDayLabel, isToday && { color: Colors.morandiApricot, fontWeight: '700' }]}>
              {d.day}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function WeeklyLegend() {
  return (
    <View style={styles.weeklyLegend}>
      <LegendDot color={Colors.morandiApricot} label="摄入" />
      <LegendDot color={Colors.morandiRose} label="消耗" />
    </View>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendDotRow}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
    </View>
  );
}

// ─── MonthlyChart ─────────────────────────────────────────────────────────────

function MonthlyChart({ data }: { data: WeekBucket[] }) {
  const maxVal = Math.max(...data.map((d) => Math.max(d.avgCalories, d.target)), 1);

  return (
    <View>
      <View style={styles.monthlyRow}>
        {data.map((bucket) => {
          const intakeH = (bucket.avgCalories / maxVal) * 100;
          const burnedH = (bucket.avgBurned / maxVal) * 100;
          const hasData = bucket.daysLogged > 0;
          return (
            <View key={bucket.label} style={styles.monthlyBar}>
              <Text style={styles.chartCalLabel}>
                {hasData ? `${(Math.round(bucket.avgCalories / 100) / 10).toFixed(1)}k` : ''}
              </Text>
              <View style={styles.monthlyBarWrapper}>
                <View style={styles.monthlyBarPair}>
                  {/* Intake bar */}
                  <View style={[styles.monthlyBarHalf, { height: 100 }]}>
                    {hasData && (
                      <View style={[styles.monthlyBarFill, { height: intakeH, backgroundColor: Colors.morandiApricot, opacity: 0.85 }]} />
                    )}
                  </View>
                  {/* Burned bar */}
                  <View style={[styles.monthlyBarHalf, { height: 100 }]}>
                    {hasData && bucket.avgBurned > 0 && (
                      <View style={[styles.monthlyBarFill, { height: burnedH, backgroundColor: Colors.morandiRose, opacity: 0.75 }]} />
                    )}
                  </View>
                </View>
                {!hasData && <View style={[styles.monthlyBarSlot, styles.monthlyBarEmpty]} />}
                {/* Target line — positioned relative to wrapper */}
                <View style={[styles.targetLine, { bottom: (bucket.target / maxVal) * 100 }]} />
              </View>
              <Text style={styles.monthlyLabel}>{bucket.label}</Text>
              <Text style={styles.monthlyDaysLabel}>
                {hasData ? `${bucket.daysLogged}天` : '无数据'}
              </Text>
            </View>
          );
        })}
      </View>
      <View style={styles.monthlyLegend}>
        <LegendDot color={Colors.morandiApricot} label="日均摄入" />
        <LegendDot color={Colors.morandiRose} label="日均消耗" />
        <View style={styles.legendDotRow}>
          <View style={styles.targetLegendLine} />
          <Text style={styles.legendLabel}>目标</Text>
        </View>
      </View>
    </View>
  );
}

// ─── NutritionBreakdown ───────────────────────────────────────────────────────

function NutritionBreakdown({ protein, carbs, fat }: { protein: number; carbs: number; fat: number }) {
  const total = protein * 4 + carbs * 4 + fat * 9;
  if (total === 0) return <Text style={styles.emptyHint}>今日暂无饮食记录</Text>;
  const proteinPct = Math.round((protein * 4 / total) * 100);
  const carbsPct = Math.round((carbs * 4 / total) * 100);
  const fatPct = 100 - proteinPct - carbsPct;

  return (
    <View>
      <View style={styles.breakdownBar}>
        <View style={[styles.breakdownSegment, { flex: proteinPct, backgroundColor: Colors.morandiGreen }]} />
        <View style={[styles.breakdownSegment, { flex: carbsPct, backgroundColor: Colors.morandiApricot }]} />
        <View style={[styles.breakdownSegment, { flex: fatPct, backgroundColor: Colors.morandiRose }]} />
      </View>
      <View style={styles.breakdownLegend}>
        <MacroLegendItem color={Colors.morandiGreen} label="蛋白质" pct={proteinPct} grams={protein} />
        <MacroLegendItem color={Colors.morandiApricot} label="碳水化合物" pct={carbsPct} grams={carbs} />
        <MacroLegendItem color={Colors.morandiRose} label="脂肪" pct={fatPct} grams={fat} />
      </View>
    </View>
  );
}

function MacroLegendItem({ color, label, pct, grams }: { color: string; label: string; pct: number; grams: number }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
      <Text style={styles.legendGrams}>{Math.round(grams)}g</Text>
      <Text style={[styles.legendPct, { color }]}>{pct}%</Text>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.warmWhite },
  content: { paddingHorizontal: 20 },
  headerTitle: { fontSize: 26, fontWeight: '800', color: Colors.textPrimary, marginBottom: 4 },
  headerSub: { fontSize: 12, color: Colors.textLight, marginBottom: 20 },

  // Ring card
  ringCard: {
    backgroundColor: Colors.white, borderRadius: Radius.lg, padding: 24,
    alignItems: 'center', marginBottom: 16, ...Shadow.card,
  },
  bigRingContainer: { width: 110, height: 110, position: 'relative', marginBottom: 20 },
  bigRingCenter: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  bigRingVal: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary },
  bigRingLbl: { fontSize: 11, color: Colors.textLight, marginTop: 2 },
  macrosRow: { flexDirection: 'row', gap: 20, marginBottom: 4 },
  macroItem: { alignItems: 'center', gap: 4 },
  macroVal: { fontSize: 14, fontWeight: '700' },
  macroLabel: { fontSize: 11, color: Colors.textLight },

  // Net row
  netRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16,
    backgroundColor: Colors.cream, borderRadius: Radius.sm, paddingHorizontal: 20, paddingVertical: 10 },
  netChip: { alignItems: 'center', flex: 1 },
  netChipVal: { fontSize: 15, fontWeight: '700' },
  netChipLbl: { fontSize: 10, color: Colors.textLight, marginTop: 2 },
  netEquals: { fontSize: 16, color: Colors.textLight, fontWeight: '300' },

  // Section card
  sectionCard: {
    backgroundColor: Colors.white, borderRadius: Radius.lg, padding: 20,
    marginBottom: 16, ...Shadow.card,
  },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, marginBottom: 16 },

  // Meal source bar
  mealBar: { flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', gap: 2, marginBottom: 14 },
  mealBarSeg: { height: '100%', borderRadius: 5 },
  mealLegendRow: { gap: 8 },
  mealLegendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  mealLegendLabel: { flex: 1, fontSize: 13, color: Colors.textSecondary },
  mealLegendPct: { fontSize: 13, fontWeight: '700', minWidth: 32, textAlign: 'right' },
  mealLegendCal: { fontSize: 11, color: Colors.textLight, minWidth: 56, textAlign: 'right' },

  // Weekly chart
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 12 },
  chartBar: { flex: 1, alignItems: 'center', gap: 4 },
  chartCalLabel: { fontSize: 8, color: Colors.textLight },
  chartBarGroup: { flexDirection: 'row', gap: 2, alignItems: 'flex-end' },
  chartBarSlot: { width: 10, justifyContent: 'flex-end', borderRadius: 3, overflow: 'hidden' },
  chartBarFill: { width: '100%', borderRadius: 3 },
  chartDayLabel: { fontSize: 9, color: Colors.textLight },
  weeklyLegend: { flexDirection: 'row', gap: 16, justifyContent: 'center', marginTop: 4 },
  legendDotRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { fontSize: 12, color: Colors.textSecondary },

  // Monthly chart
  monthlyRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 140, marginBottom: 12 },
  monthlyBar: { flex: 1, alignItems: 'center', position: 'relative' },
  monthlyBarWrapper: { width: '100%', height: 100, position: 'relative' },
  monthlyBarPair: { flexDirection: 'row', gap: 3, height: 100, alignItems: 'flex-end' },
  monthlyBarHalf: { flex: 1, justifyContent: 'flex-end', borderRadius: 4, overflow: 'hidden', backgroundColor: Colors.cream },
  monthlyBarSlot: { width: '100%', height: 100, justifyContent: 'flex-end', borderRadius: 6, overflow: 'hidden',
    backgroundColor: Colors.cream },
  monthlyBarFill: { width: '100%', borderRadius: 4 },
  monthlyBurnedBar: { width: '100%', backgroundColor: Colors.morandiRose, opacity: 0.7, borderRadius: 4 },
  monthlyBarEmpty: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: Colors.sand, opacity: 0.2, borderRadius: 6 },
  targetLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: Colors.morandiApricot, opacity: 0.6 },
  monthlyLabel: { fontSize: 11, color: Colors.textSecondary, marginTop: 6, fontWeight: '600' },
  monthlyDaysLabel: { fontSize: 9, color: Colors.textLight },
  monthlyLegend: { flexDirection: 'row', gap: 16, justifyContent: 'center', marginTop: 4 },
  targetLegendLine: { width: 16, height: 1.5, backgroundColor: Colors.morandiApricot, opacity: 0.7 },

  // Nutrition breakdown
  breakdownBar: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', gap: 2, marginBottom: 12 },
  breakdownSegment: { height: '100%', borderRadius: 6 },
  breakdownLegend: { gap: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendGrams: { fontSize: 12, color: Colors.textLight, minWidth: 36 },
  legendPct: { fontSize: 13, fontWeight: '700' },

  emptyHint: { fontSize: 13, color: Colors.textLight, textAlign: 'center', paddingVertical: 12 },
});
