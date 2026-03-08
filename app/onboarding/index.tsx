import React, { useState } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useUserStore } from '@/stores/userStore';
import { useNutritionStore } from '@/stores/nutritionStore';
import { calculateDailyCalorieTarget } from '@/utils/nutrition';
import { ActivityLevel, GoalType } from '@/types/user';
import { Colors, Radius, Shadow } from '@/constants/tokens';

// ─── Types ────────────────────────────────────────────────────────────────────
type Gender = 'male' | 'female';

interface FormData {
  name: string;
  gender: Gender;
  heightCm: string;
  weightKg: string;
  age: string;
  goalType: GoalType;
  activityLevel: ActivityLevel;
}

// ─── Step Config ──────────────────────────────────────────────────────────────
const GOALS: { value: GoalType; label: string; emoji: string; desc: string }[] = [
  { value: 'lose', label: '减脂', emoji: '🔥', desc: '健康减脂，保持肌肉' },
  { value: 'gain', label: '增肌', emoji: '💪', desc: '增加肌肉，塑造体型' },
  { value: 'maintain', label: '维持', emoji: '⚖️', desc: '保持现有体重' },
  { value: 'healthy', label: '健康饮食', emoji: '🥗', desc: '均衡营养，提升活力' },
];

const ACTIVITIES: { value: ActivityLevel; label: string; desc: string }[] = [
  { value: 'sedentary', label: '久坐不动', desc: '几乎不运动，办公室工作' },
  { value: 'light', label: '轻度运动', desc: '每周1-3次轻度运动' },
  { value: 'moderate', label: '中度运动', desc: '每周3-5次中等强度' },
  { value: 'active', label: '积极运动', desc: '每周6-7次高强度运动' },
  { value: 'very_active', label: '高强度', desc: '每天高强度或体力劳动' },
];

// ─── Main Component ───────────────────────────────────────────────────────────
export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { setProfile } = useUserStore();
  const { setTargets } = useNutritionStore();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormData>({
    name: '',
    gender: 'female',
    heightCm: '',
    weightKg: '',
    age: '',
    goalType: 'maintain',
    activityLevel: 'moderate',
  });

  const totalSteps = 4;
  const progress = (step + 1) / totalSteps;

  function patch(key: keyof FormData, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function canNext(): boolean {
    if (step === 0) return form.name.trim().length >= 1;
    if (step === 1) {
      const h = parseFloat(form.heightCm);
      const w = parseFloat(form.weightKg);
      const a = parseInt(form.age);
      return h >= 100 && h <= 250 && w >= 20 && w <= 300 && a >= 10 && a <= 100;
    }
    return true;
  }

  function finish() {
    const weightKg = parseFloat(form.weightKg);
    const heightCm = parseFloat(form.heightCm);
    const age = parseInt(form.age);

    const profile = {
      id: `user-${Date.now()}`,
      name: form.name.trim(),
      displayName: form.name.trim(),
      gender: form.gender,
      heightCm,
      weightKg,
      targetWeightKg: form.goalType === 'lose' ? Math.round(weightKg * 0.9) : weightKg,
      age,
      goalType: form.goalType,
      activityLevel: form.activityLevel,
      dailyWaterTargetMl: 2000,
      streakDays: 0,
      totalFoodsLogged: 0,
      memberSince: new Date().toISOString(),
      badges: [],
      weightLog: [],
      onboardingDone: true,
      // placeholders, recalculated below
      dailyCalorieTarget: 2000,
      dailyProteinTarget: 100,
      dailyCarbsTarget: 250,
      dailyFatTarget: 67,
    };

    const calories = calculateDailyCalorieTarget(profile);
    const protein = Math.round((calories * 0.30) / 4);
    const carbs = Math.round((calories * 0.45) / 4);
    const fat = Math.round((calories * 0.25) / 9);

    const finalProfile = { ...profile, dailyCalorieTarget: calories, dailyProteinTarget: protein, dailyCarbsTarget: carbs, dailyFatTarget: fat };

    setProfile(finalProfile);
    setTargets({ calories, protein, carbs, fat, waterMl: 2000 });

    router.replace('/(tabs)');
  }

  function handleNext() {
    if (step < totalSteps - 1) {
      setStep((s) => s + 1);
    } else {
      finish();
    }
  }

  function handleBack() {
    if (step > 0) setStep((s) => s - 1);
  }

  return (
    <LinearGradient
      colors={['#FAF8F5', '#F5F0E8']}
      style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
    >
      {/* Progress bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        <Text style={styles.progressText}>{step + 1} / {totalSteps}</Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.kav}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {step === 0 && <StepName form={form} patch={patch} />}
          {step === 1 && <StepBody form={form} patch={patch} />}
          {step === 2 && <StepGoal form={form} patch={patch} />}
          {step === 3 && <StepActivity form={form} patch={patch} />}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom buttons */}
      <View style={styles.footer}>
        {step > 0 && (
          <Pressable style={styles.backBtn} onPress={handleBack}>
            <Text style={styles.backText}>返回</Text>
          </Pressable>
        )}
        <Pressable
          style={[styles.nextBtn, !canNext() && styles.nextBtnDisabled]}
          onPress={handleNext}
          disabled={!canNext()}
        >
          <Text style={styles.nextText}>
            {step === totalSteps - 1 ? '开始记录 →' : '下一步 →'}
          </Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

// ─── Step 1: 姓名 + 性别 ──────────────────────────────────────────────────────
function StepName({ form, patch }: { form: FormData; patch: (k: keyof FormData, v: string) => void }) {
  return (
    <View style={styles.stepContainer}>
      <Text style={styles.stepEmoji}>👋</Text>
      <Text style={styles.stepTitle}>你好！我来认识你</Text>
      <Text style={styles.stepSubtitle}>告诉我一点关于你的信息，帮助我计算专属热量目标</Text>

      <Text style={styles.label}>你的昵称</Text>
      <TextInput
        style={styles.input}
        placeholder="请输入你的昵称"
        placeholderTextColor={Colors.textLight}
        value={form.name}
        onChangeText={(v) => patch('name', v)}
        maxLength={20}
      />

      <Text style={[styles.label, { marginTop: 24 }]}>你的性别</Text>
      <View style={styles.genderRow}>
        {([['female', '👩', '女性'], ['male', '👨', '男性']] as const).map(([val, emoji, label]) => (
          <Pressable
            key={val}
            style={[styles.genderCard, form.gender === val && styles.genderCardActive]}
            onPress={() => patch('gender', val)}
          >
            <Text style={styles.genderEmoji}>{emoji}</Text>
            <Text style={[styles.genderLabel, form.gender === val && styles.genderLabelActive]}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// ─── Step 2: 身体数据 ─────────────────────────────────────────────────────────
function StepBody({ form, patch }: { form: FormData; patch: (k: keyof FormData, v: string) => void }) {
  return (
    <View style={styles.stepContainer}>
      <Text style={styles.stepEmoji}>📏</Text>
      <Text style={styles.stepTitle}>你的身体数据</Text>
      <Text style={styles.stepSubtitle}>用于精准计算你的每日热量消耗（TDEE）</Text>

      {([
        ['heightCm', '身高', 'cm', '100-250'],
        ['weightKg', '体重', 'kg', '20-300'],
        ['age', '年龄', '岁', '10-100'],
      ] as const).map(([key, label, unit, placeholder]) => (
        <View key={key} style={styles.numericRow}>
          <Text style={styles.label}>{label}</Text>
          <View style={styles.numericInput}>
            <TextInput
              style={styles.numericField}
              placeholder={placeholder}
              placeholderTextColor={Colors.textLight}
              value={form[key]}
              onChangeText={(v) => patch(key, v)}
              keyboardType="numeric"
              maxLength={5}
            />
            <Text style={styles.unit}>{unit}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

// ─── Step 3: 目标 ─────────────────────────────────────────────────────────────
function StepGoal({ form, patch }: { form: FormData; patch: (k: keyof FormData, v: string) => void }) {
  return (
    <View style={styles.stepContainer}>
      <Text style={styles.stepEmoji}>🎯</Text>
      <Text style={styles.stepTitle}>你的目标是什么？</Text>
      <Text style={styles.stepSubtitle}>我们会根据目标调整你的热量方案</Text>

      {GOALS.map((g) => (
        <Pressable
          key={g.value}
          style={[styles.optionCard, form.goalType === g.value && styles.optionCardActive]}
          onPress={() => patch('goalType', g.value)}
        >
          <Text style={styles.optionEmoji}>{g.emoji}</Text>
          <View style={styles.optionInfo}>
            <Text style={[styles.optionLabel, form.goalType === g.value && styles.optionLabelActive]}>
              {g.label}
            </Text>
            <Text style={styles.optionDesc}>{g.desc}</Text>
          </View>
          {form.goalType === g.value && (
            <View style={styles.checkDot} />
          )}
        </Pressable>
      ))}
    </View>
  );
}

// ─── Step 4: 活动水平 ─────────────────────────────────────────────────────────
function StepActivity({ form, patch }: { form: FormData; patch: (k: keyof FormData, v: string) => void }) {
  return (
    <View style={styles.stepContainer}>
      <Text style={styles.stepEmoji}>🏃</Text>
      <Text style={styles.stepTitle}>你的日常活动量</Text>
      <Text style={styles.stepSubtitle}>影响你每日总热量消耗的关键因素</Text>

      {ACTIVITIES.map((a) => (
        <Pressable
          key={a.value}
          style={[styles.optionCard, form.activityLevel === a.value && styles.optionCardActive]}
          onPress={() => patch('activityLevel', a.value)}
        >
          <View style={styles.optionInfo}>
            <Text style={[styles.optionLabel, form.activityLevel === a.value && styles.optionLabelActive]}>
              {a.label}
            </Text>
            <Text style={styles.optionDesc}>{a.desc}</Text>
          </View>
          {form.activityLevel === a.value && (
            <View style={styles.checkDot} />
          )}
        </Pressable>
      ))}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1 },
  progressContainer: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.sand,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.morandiApricot,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: Colors.textLight,
    fontWeight: '600',
  },
  kav: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 24, flexGrow: 1 },

  // Step layout
  stepContainer: { paddingTop: 32, gap: 8 },
  stepEmoji: { fontSize: 48, marginBottom: 8 },
  stepTitle: { fontSize: 26, fontWeight: '800', color: Colors.textPrimary, lineHeight: 32 },
  stepSubtitle: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20, marginBottom: 16 },

  // Inputs
  label: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginBottom: 8 },
  input: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: 16,
    fontSize: 16,
    color: Colors.textPrimary,
    ...Shadow.cardSm,
  },

  // Gender
  genderRow: { flexDirection: 'row', gap: 12 },
  genderCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: 20,
    alignItems: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: 'transparent',
    ...Shadow.cardSm,
  },
  genderCardActive: { borderColor: Colors.morandiApricot, backgroundColor: '#FFF8F3' },
  genderEmoji: { fontSize: 32 },
  genderLabel: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  genderLabelActive: { color: Colors.morandiApricot },

  // Numeric inputs
  numericRow: { marginBottom: 16 },
  numericInput: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    ...Shadow.cardSm,
  },
  numericField: {
    flex: 1,
    fontSize: 16,
    color: Colors.textPrimary,
    paddingVertical: 16,
  },
  unit: { fontSize: 14, color: Colors.textLight, fontWeight: '600' },

  // Option cards (goal / activity)
  optionCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    ...Shadow.cardSm,
  },
  optionCardActive: { borderColor: Colors.morandiApricot, backgroundColor: '#FFF8F3' },
  optionEmoji: { fontSize: 28 },
  optionInfo: { flex: 1 },
  optionLabel: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  optionLabelActive: { color: Colors.morandiApricotDark },
  optionDesc: { fontSize: 12, color: Colors.textLight, marginTop: 2 },
  checkDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.morandiApricot,
  },

  // Footer buttons
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backBtn: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: Radius.md,
    backgroundColor: Colors.sand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: { fontSize: 15, fontWeight: '600', color: Colors.textSecondary },
  nextBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: Radius.md,
    backgroundColor: Colors.morandiApricot,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.addBtn,
  },
  nextBtnDisabled: { opacity: 0.4, shadowOpacity: 0 },
  nextText: { fontSize: 16, fontWeight: '700', color: Colors.white },
});
