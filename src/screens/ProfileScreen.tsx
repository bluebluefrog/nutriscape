import React, { useState, useEffect } from 'react';
import {
  ScrollView, View, Text, Pressable, StyleSheet, Modal, TextInput, KeyboardAvoidingView, Platform, Switch,
} from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Polyline, Circle } from 'react-native-svg';
import { useUserStore } from '@/stores/userStore';
import { useNutritionStore } from '@/stores/nutritionStore';
import { Colors, Radius, Shadow, TAB_BAR_HEIGHT } from '@/constants/tokens';
import { useUIStore } from '@/stores/uiStore';
import Toast from '@/components/ui/Toast';
import { WeightEntry, GoalType, ActivityLevel } from '@/types/user';
import { calculateDailyCalorieTarget, calculateMacroTargets } from '@/utils/nutrition';
import { getApiKey, setApiKey, clearApiKey } from '@/utils/aiService';

const GOAL_OPTIONS: { value: GoalType; label: string }[] = [
  { value: 'lose', label: '减脂' },
  { value: 'maintain', label: '维持' },
  { value: 'gain', label: '增肌' },
];

const ACTIVITY_OPTIONS: { value: ActivityLevel; label: string }[] = [
  { value: 'sedentary', label: '久坐' },
  { value: 'light', label: '轻度' },
  { value: 'moderate', label: '适中' },
  { value: 'active', label: '活跃' },
  { value: 'very_active', label: '极活跃' },
];

// Only real-functional settings (CQO: cut placeholders)
const SETTINGS = [
  { icon: '📤', label: '导出数据', id: 'export' },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { profile, logWeight, setProfile, isAuthEnabled, setAuthEnabled } = useUserStore();
  const { setTargets } = useNutritionStore();
  const { showToast, toasts, dismissToast } = useUIStore();

  // ─── Weight modal ──────────────────────────────────────────────────────────
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [weightInput, setWeightInput] = useState('');

  const handleLogWeight = () => {
    const kg = parseFloat(weightInput);
    if (isNaN(kg) || kg < 20 || kg > 300) {
      showToast('请输入有效体重（20-300 kg）');
      return;
    }
    logWeight(kg);
    // CQO: weight change must trigger TDEE recalc
    const updatedProfile = { ...profile, weightKg: kg };
    const newCalories = calculateDailyCalorieTarget(updatedProfile);
    setTargets({ calories: newCalories, ...calculateMacroTargets(newCalories) });
    showToast(`体重 ${kg} kg 已记录，热量目标更新为 ${newCalories} kcal`);
    setShowWeightModal(false);
    setWeightInput('');
  };

  // ─── API Key modal ─────────────────────────────────────────────────────────
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [currentApiKeyMasked, setCurrentApiKeyMasked] = useState<string | null>(null);

  useEffect(() => {
    getApiKey().then((key) => {
      if (key) setCurrentApiKeyMasked(`sk-ant-…${key.slice(-6)}`);
    });
  }, [showApiKeyModal]);

  const handleSaveApiKey = async () => {
    const trimmed = apiKeyInput.trim();
    if (!trimmed.startsWith('sk-ant-')) {
      showToast('API Key 格式错误（应以 sk-ant- 开头）');
      return;
    }
    await setApiKey(trimmed);
    setCurrentApiKeyMasked(`sk-ant-…${trimmed.slice(-6)}`);
    setApiKeyInput('');
    setShowApiKeyModal(false);
    showToast('API Key 已保存');
  };

  const handleClearApiKey = async () => {
    await clearApiKey();
    setCurrentApiKeyMasked(null);
    setApiKeyInput('');
    showToast('API Key 已清除');
  };

  // ─── Edit profile modal ────────────────────────────────────────────────────
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    displayName: '',
    heightCm: '',
    age: '',
    gender: 'female' as 'male' | 'female',
    goalType: 'maintain' as GoalType,
    activityLevel: 'moderate' as ActivityLevel,
  });

  const openEditModal = () => {
    setEditForm({
      displayName: profile.displayName,
      heightCm: profile.heightCm.toString(),
      age: profile.age.toString(),
      gender: profile.gender,
      goalType: profile.goalType === 'healthy' ? 'maintain' : profile.goalType,
      activityLevel: profile.activityLevel,
    });
    setShowEditModal(true);
  };

  const handleSaveProfile = () => {
    const h = parseInt(editForm.heightCm);
    const a = parseInt(editForm.age);
    if (!editForm.displayName.trim()) { showToast('请输入昵称'); return; }
    if (isNaN(h) || h < 100 || h > 250) { showToast('请输入有效身高（100-250 cm）'); return; }
    if (isNaN(a) || a < 10 || a > 100) { showToast('请输入有效年龄（10-100 岁）'); return; }

    const updates = {
      displayName: editForm.displayName.trim(),
      name: editForm.displayName.trim(),
      heightCm: h,
      age: a,
      gender: editForm.gender,
      goalType: editForm.goalType,
      activityLevel: editForm.activityLevel,
    };
    setProfile(updates);

    // 脏检查：只有影响 TDEE 的字段变化才触发重算
    const tdeeChanged =
      h !== profile.heightCm ||
      a !== profile.age ||
      editForm.gender !== profile.gender ||
      editForm.goalType !== profile.goalType ||
      editForm.activityLevel !== profile.activityLevel;

    if (tdeeChanged) {
      const updatedProfile = { ...profile, ...updates };
      const newCalories = calculateDailyCalorieTarget(updatedProfile);
      setTargets({ calories: newCalories, ...calculateMacroTargets(newCalories) });
      showToast(`资料已更新，热量目标 ${newCalories} 大卡/天`);
    } else {
      showToast('资料已更新');
    }
    setShowEditModal(false);
  };

  const weightLog = profile.weightLog ?? [];
  const last7 = weightLog.slice(-7);

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 16, paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 20 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Avatar & name */}
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{profile.displayName[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.displayName}>{profile.displayName}</Text>
          <Text style={styles.profileSub}>
            {profile.goalType === 'lose' ? '减脂计划' : profile.goalType === 'gain' ? '增肌计划' : '维持体重'} ·{' '}
            {profile.dailyCalorieTarget} 大卡/天
          </Text>
        </View>
        <Pressable style={styles.editHeaderBtn} onPress={openEditModal}>
          <Text style={styles.editHeaderText}>编辑</Text>
        </Pressable>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <StatCard value={profile.streakDays.toString()} label="已坚持天数" emoji="🔥" />
        <StatCard value={profile.totalFoodsLogged.toString()} label="记录食物数" emoji="🍱" />
        <StatCard value={`${profile.weightKg}`} label="当前体重(kg)" emoji="⚖️" />
      </View>

      {/* Weight tracking card */}
      <WeightCard
        current={profile.weightKg}
        target={profile.targetWeightKg}
        log={last7}
        onAdd={() => { setWeightInput(profile.weightKg.toString()); setShowWeightModal(true); }}
      />

      {/* Badges */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>成就徽章</Text>
        {profile.badges.length === 0 ? (
          <Text style={styles.emptyBadge}>坚持记录饮食，解锁专属徽章！</Text>
        ) : (
          <View style={styles.badgesGrid}>
            {profile.badges.map((badge) => (
              <View key={badge.id} style={styles.badge}>
                <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
                <Text style={styles.badgeName}>{badge.name}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Settings */}
      <View style={styles.card}>
        <Pressable style={styles.settingsItem} onPress={openEditModal}>
          <View style={styles.settingsIcon}><Text style={styles.settingsEmoji}>✏️</Text></View>
          <Text style={styles.settingsLabel}>编辑资料</Text>
          <Text style={styles.settingsArrow}>›</Text>
        </Pressable>
        {SETTINGS.map((item) => (
          <Pressable
            key={item.label}
            style={[styles.settingsItem, styles.settingsBorder]}
            onPress={() => showToast(`${item.label}功能即将上线`)}
          >
            <View style={styles.settingsIcon}>
              <Text style={styles.settingsEmoji}>{item.icon}</Text>
            </View>
            <Text style={styles.settingsLabel}>{item.label}</Text>
            <Text style={styles.settingsArrow}>›</Text>
          </Pressable>
        ))}
        <Pressable
          style={[styles.settingsItem, styles.settingsBorder]}
          onPress={() => { setApiKeyInput(''); setShowApiKeyModal(true); }}
        >
          <View style={styles.settingsIcon}><Text style={styles.settingsEmoji}>🤖</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.settingsLabel}>Claude API Key</Text>
            {currentApiKeyMasked && (
              <Text style={styles.apiKeyMasked}>{currentApiKeyMasked}</Text>
            )}
          </View>
          <Text style={[styles.settingsArrow, currentApiKeyMasked ? { color: Colors.morandiGreen } : {}]}>
            {currentApiKeyMasked ? '已配置' : '未配置'}
          </Text>
        </Pressable>

        {/* Privacy Lock toggle */}
        <View style={[styles.settingsItem, styles.settingsBorder]}>
          <View style={styles.settingsIcon}><Text style={styles.settingsEmoji}>🔒</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.settingsLabel}>隐私锁定</Text>
            <Text style={styles.settingsSubLabel}>
              {isAuthEnabled ? 'Face ID / Touch ID 已启用' : '进入应用时需验证身份'}
            </Text>
          </View>
          <Switch
            value={isAuthEnabled}
            onValueChange={async (val) => {
              if (val) {
                // Check hardware before enabling
                const hasHardware = await LocalAuthentication.hasHardwareAsync();
                const isEnrolled = await LocalAuthentication.isEnrolledAsync();
                if (!hasHardware || !isEnrolled) {
                  showToast('此设备不支持生物识别或未设置密码');
                  return;
                }
                // Verify once before enabling — ensures user isn't locking themselves out
                const result = await LocalAuthentication.authenticateAsync({
                  promptMessage: '验证后启用隐私锁',
                  fallbackLabel: '使用密码',
                  disableDeviceFallback: false,
                });
                if (result.success) {
                  setAuthEnabled(true);
                  showToast('隐私锁已启用');
                }
              } else {
                setAuthEnabled(false);
                showToast('隐私锁已关闭');
              }
            }}
            trackColor={{ false: Colors.sand, true: Colors.morandiApricot }}
            thumbColor="#fff"
          />
        </View>
      </View>

      {/* Weight input modal */}
      <Modal visible={showWeightModal} transparent animationType="slide" onRequestClose={() => setShowWeightModal(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable style={styles.modalBg} onPress={() => setShowWeightModal(false)} />
          <View style={[styles.modalSheet, { paddingBottom: insets.bottom + 16 }]}>
            <Text style={styles.modalTitle}>记录体重</Text>
            <View style={styles.weightInputRow}>
              <TextInput
                style={styles.weightInput}
                value={weightInput}
                onChangeText={setWeightInput}
                keyboardType="decimal-pad"
                placeholder={profile.weightKg.toString()}
                placeholderTextColor={Colors.textLight}
                autoFocus
                selectTextOnFocus
              />
              <Text style={styles.weightUnit}>kg</Text>
            </View>
            <View style={styles.weightBtnRow}>
              <Pressable style={styles.cancelBtn} onPress={() => setShowWeightModal(false)}>
                <Text style={styles.cancelText}>取消</Text>
              </Pressable>
              <Pressable style={styles.confirmBtn} onPress={handleLogWeight}>
                <Text style={styles.confirmText}>记录</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Edit profile modal */}
      <Modal visible={showEditModal} transparent animationType="slide" onRequestClose={() => setShowEditModal(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable style={styles.modalBg} onPress={() => setShowEditModal(false)} />
          <ScrollView
            style={[styles.modalSheet, { maxHeight: '85%' }]}
            contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.modalTitle}>编辑资料</Text>

            <Text style={styles.fieldLabel}>昵称</Text>
            <TextInput
              style={styles.fieldInput}
              value={editForm.displayName}
              onChangeText={(v) => setEditForm((f) => ({ ...f, displayName: v }))}
              placeholder="你的昵称"
              placeholderTextColor={Colors.textLight}
            />

            <Text style={styles.fieldLabel}>身高（cm）</Text>
            <TextInput
              style={styles.fieldInput}
              value={editForm.heightCm}
              onChangeText={(v) => setEditForm((f) => ({ ...f, heightCm: v }))}
              keyboardType="numeric"
              placeholder="例：165"
              placeholderTextColor={Colors.textLight}
            />

            <Text style={styles.fieldLabel}>年龄</Text>
            <TextInput
              style={styles.fieldInput}
              value={editForm.age}
              onChangeText={(v) => setEditForm((f) => ({ ...f, age: v }))}
              keyboardType="numeric"
              placeholder="例：25"
              placeholderTextColor={Colors.textLight}
            />

            <Text style={styles.fieldLabel}>性别</Text>
            <View style={styles.toggleRow}>
              {(['female', 'male'] as const).map((g) => (
                <Pressable
                  key={g}
                  style={[styles.toggleBtn, editForm.gender === g && styles.toggleBtnActive]}
                  onPress={() => setEditForm((f) => ({ ...f, gender: g }))}
                >
                  <Text style={[styles.toggleText, editForm.gender === g && styles.toggleTextActive]}>
                    {g === 'female' ? '女' : '男'}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.fieldLabel}>目标</Text>
            <View style={styles.toggleRow}>
              {GOAL_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.value}
                  style={[styles.toggleBtn, editForm.goalType === opt.value && styles.toggleBtnActive]}
                  onPress={() => setEditForm((f) => ({ ...f, goalType: opt.value }))}
                >
                  <Text style={[styles.toggleText, editForm.goalType === opt.value && styles.toggleTextActive]}>
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.fieldLabel}>活动水平</Text>
            <View style={styles.toggleRow}>
              {ACTIVITY_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.value}
                  style={[styles.toggleBtn, styles.toggleBtnSm, editForm.activityLevel === opt.value && styles.toggleBtnActive]}
                  onPress={() => setEditForm((f) => ({ ...f, activityLevel: opt.value }))}
                >
                  <Text style={[styles.toggleText, styles.toggleTextSm, editForm.activityLevel === opt.value && styles.toggleTextActive]}>
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.weightBtnRow}>
              <Pressable style={styles.cancelBtn} onPress={() => setShowEditModal(false)}>
                <Text style={styles.cancelText}>取消</Text>
              </Pressable>
              <Pressable style={styles.confirmBtn} onPress={handleSaveProfile}>
                <Text style={styles.confirmText}>保存并更新目标</Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      {/* API Key modal */}
      <Modal visible={showApiKeyModal} transparent animationType="slide" onRequestClose={() => setShowApiKeyModal(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable style={styles.modalBg} onPress={() => setShowApiKeyModal(false)} />
          <View style={[styles.modalSheet, { paddingBottom: insets.bottom + 16 }]}>
            <Text style={styles.modalTitle}>🤖 Claude API Key</Text>
            <Text style={styles.apiKeyDesc}>
              用于 AI 拍照识别和周报生成。在 Anthropic Console 获取后粘贴至此处。Key 仅存于本机，不会上传。
            </Text>
            <TextInput
              style={[styles.weightInput, { flex: 0, width: '100%', fontSize: 13, letterSpacing: 0.5 }]}
              value={apiKeyInput}
              onChangeText={setApiKeyInput}
              placeholder="sk-ant-api03-..."
              placeholderTextColor={Colors.textLight}
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry={false}
              autoFocus
            />
            {currentApiKeyMasked && (
              <Text style={styles.apiKeyMasked}>当前：{currentApiKeyMasked}</Text>
            )}
            <View style={styles.weightBtnRow}>
              {currentApiKeyMasked && (
                <Pressable style={[styles.cancelBtn, { borderColor: Colors.morandiRose }]} onPress={handleClearApiKey}>
                  <Text style={[styles.cancelText, { color: Colors.morandiRose }]}>清除</Text>
                </Pressable>
              )}
              <Pressable style={styles.cancelBtn} onPress={() => setShowApiKeyModal(false)}>
                <Text style={styles.cancelText}>取消</Text>
              </Pressable>
              <Pressable style={styles.confirmBtn} onPress={handleSaveApiKey}>
                <Text style={styles.confirmText}>保存</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {toasts.map((t) => (
        <Toast key={t.id} message={t.message} onDismiss={() => dismissToast(t.id)} />
      ))}
    </ScrollView>
  );
}

// ─── Weight Card ──────────────────────────────────────────────────────────────
function WeightCard({
  current, target, log, onAdd,
}: { current: number; target: number; log: WeightEntry[]; onAdd: () => void }) {
  const diff = +(current - target).toFixed(1);
  const diffLabel = diff === 0 ? '已达目标' : diff > 0 ? `距目标还差 ${diff} kg` : `已超目标 ${Math.abs(diff)} kg`;
  const diffColor = diff === 0 ? Colors.morandiGreen : diff > 0 ? Colors.morandiApricot : Colors.morandiRose;

  // Progress: how close to target (0=far, 1=reached). Only valid for lose/gain context
  const startWeight = log.length > 0 ? log[0].weightKg : current;
  const totalNeeded = Math.abs(startWeight - target);
  const done = totalNeeded > 0 ? Math.min(1, Math.abs(startWeight - current) / totalNeeded) : 1;

  return (
    <View style={wc.card}>
      <View style={wc.headerRow}>
        <Text style={wc.title}>体重追踪</Text>
        <Pressable style={wc.addBtn} onPress={onAdd}>
          <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
            <Path d="M12 5v14M5 12h14" stroke={Colors.morandiBlue} strokeWidth={2.5} strokeLinecap="round" />
          </Svg>
          <Text style={wc.addText}>记录</Text>
        </Pressable>
      </View>

      {/* Current vs target */}
      <View style={wc.weightRow}>
        <View style={wc.weightBlock}>
          <Text style={wc.weightVal}>{current}</Text>
          <Text style={wc.weightLbl}>当前 kg</Text>
        </View>
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
          <Path d="M5 12h14M12 5l7 7-7 7" stroke={Colors.textLight} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
        <View style={wc.weightBlock}>
          <Text style={[wc.weightVal, { color: Colors.morandiGreen }]}>{target}</Text>
          <Text style={wc.weightLbl}>目标 kg</Text>
        </View>
        <View style={wc.diffBlock}>
          <Text style={[wc.diffText, { color: diffColor }]}>{diffLabel}</Text>
          {totalNeeded > 0 && (
            <View style={wc.progressTrack}>
              <View style={[wc.progressFill, { width: `${Math.round(done * 100)}%`, backgroundColor: diffColor }]} />
            </View>
          )}
        </View>
      </View>

      {/* Sparkline chart */}
      {log.length >= 2 ? (
        <WeightSparkline entries={log} />
      ) : (
        <View style={wc.emptyChart}>
          <Text style={wc.emptyText}>记录 2 次以上体重后显示趋势图</Text>
        </View>
      )}
    </View>
  );
}

// ─── Weight Sparkline ─────────────────────────────────────────────────────────
const CHART_W = 280;
const CHART_H = 64;

function WeightSparkline({ entries }: { entries: WeightEntry[] }) {
  const weights = entries.map((e) => e.weightKg);
  const minW = Math.min(...weights);
  const maxW = Math.max(...weights);
  const range = maxW - minW || 1;

  const points = entries.map((e, i) => {
    const x = (i / (entries.length - 1)) * CHART_W;
    const y = CHART_H - ((e.weightKg - minW) / range) * (CHART_H - 12) - 6;
    return { x, y, entry: e };
  });

  const polyPoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <View style={wc.chartWrap}>
      <Svg width={CHART_W} height={CHART_H + 4}>
        <Polyline
          points={polyPoints}
          fill="none"
          stroke={Colors.morandiBlue}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map((p, i) => (
          <Circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={i === points.length - 1 ? 5 : 3}
            fill={i === points.length - 1 ? Colors.morandiBlue : Colors.white}
            stroke={Colors.morandiBlue}
            strokeWidth={2}
          />
        ))}
      </Svg>
      {/* Date labels */}
      <View style={wc.chartLabels}>
        <Text style={wc.chartLbl}>{formatDateShort(entries[0].date)}</Text>
        <Text style={wc.chartLbl}>{formatDateShort(entries[entries.length - 1].date)}</Text>
      </View>
    </View>
  );
}

function formatDateShort(date: string): string {
  const d = new Date(date + 'T00:00:00');
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function StatCard({ value, label, emoji }: { value: string; label: string; emoji: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const wc = StyleSheet.create({
  card: {
    backgroundColor: Colors.white, borderRadius: Radius.lg, padding: 18,
    marginBottom: 16, ...Shadow.card,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  title: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#EEF4FF', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5,
  },
  addText: { fontSize: 12, color: Colors.morandiBlue, fontWeight: '600' },
  weightRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  weightBlock: { alignItems: 'center', minWidth: 50 },
  weightVal: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary },
  weightLbl: { fontSize: 10, color: Colors.textLight, marginTop: 2 },
  diffBlock: { flex: 1 },
  diffText: { fontSize: 12, fontWeight: '600' },
  progressTrack: {
    height: 4, backgroundColor: '#EDE8E0', borderRadius: 2, marginTop: 6, overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 2 },
  chartWrap: { alignItems: 'center' },
  chartLabels: { flexDirection: 'row', justifyContent: 'space-between', width: CHART_W, marginTop: 4 },
  chartLbl: { fontSize: 10, color: Colors.textLight },
  emptyChart: {
    backgroundColor: Colors.warmWhite, borderRadius: Radius.md, padding: 16, alignItems: 'center',
  },
  emptyText: { fontSize: 12, color: Colors.textLight },
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.warmWhite },
  content: { paddingHorizontal: 20 },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 20 },
  avatar: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: Colors.morandiApricot,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 28, color: Colors.white, fontWeight: '700' },
  displayName: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary },
  profileSub: { fontSize: 12, color: Colors.textLight, marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: {
    flex: 1, backgroundColor: Colors.white, borderRadius: Radius.md,
    padding: 14, alignItems: 'center', gap: 4, ...Shadow.cardSm,
  },
  statEmoji: { fontSize: 20 },
  statValue: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary },
  statLabel: { fontSize: 10, color: Colors.textLight, textAlign: 'center' },
  card: {
    backgroundColor: Colors.white, borderRadius: Radius.lg,
    padding: 20, marginBottom: 16, ...Shadow.card,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginBottom: 14 },
  emptyBadge: { fontSize: 13, color: Colors.textLight, textAlign: 'center', paddingVertical: 8 },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  badge: { alignItems: 'center', gap: 4, width: '28%' },
  badgeEmoji: { fontSize: 32 },
  badgeName: { fontSize: 11, color: Colors.textSecondary, textAlign: 'center', fontWeight: '500' },
  settingsItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: 14 },
  settingsBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#F0EDE8' },
  settingsIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: Colors.cream, alignItems: 'center', justifyContent: 'center',
  },
  settingsEmoji: { fontSize: 18 },
  settingsLabel: { fontSize: 14, fontWeight: '500', color: Colors.textPrimary },
  settingsSubLabel: { fontSize: 11, color: Colors.textLight, marginTop: 2 },
  settingsArrow: { fontSize: 13, fontWeight: '600', color: Colors.textLight },
  apiKeyMasked: { fontSize: 11, color: Colors.textLight, marginTop: 2 },
  apiKeyDesc: { fontSize: 13, color: Colors.textSecondary, lineHeight: 18, marginBottom: 12 },
  editHeaderBtn: {
    backgroundColor: Colors.cream, borderRadius: 14,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  editHeaderText: { fontSize: 13, fontWeight: '600', color: Colors.morandiApricot },
  // Edit form
  fieldLabel: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, marginBottom: 6, marginTop: 16 },
  fieldInput: {
    backgroundColor: Colors.cream, borderRadius: Radius.md,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: Colors.textPrimary,
  },
  toggleRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  toggleBtn: {
    flex: 1, paddingVertical: 10, borderRadius: Radius.md,
    backgroundColor: Colors.cream, alignItems: 'center', minWidth: 60,
  },
  toggleBtnSm: { paddingVertical: 8 },
  toggleBtnActive: { backgroundColor: Colors.morandiApricot },
  toggleText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  toggleTextSm: { fontSize: 12 },
  toggleTextActive: { color: Colors.white },
  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBg: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.35)' },
  modalSheet: {
    backgroundColor: Colors.warmWhite,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 24, paddingTop: 28, gap: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, textAlign: 'center' },
  weightInputRow: {
    flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 8,
  },
  weightInput: {
    fontSize: 52, fontWeight: '800', color: Colors.morandiBlue,
    borderBottomWidth: 2, borderBottomColor: Colors.morandiBlue,
    minWidth: 120, textAlign: 'center', paddingBottom: 4,
  },
  weightUnit: { fontSize: 20, color: Colors.textSecondary, fontWeight: '600' },
  weightBtnRow: { flexDirection: 'row', gap: 12 },
  cancelBtn: {
    flex: 1, paddingVertical: 14, borderRadius: Radius.md,
    backgroundColor: Colors.cream, alignItems: 'center',
  },
  cancelText: { fontSize: 15, fontWeight: '600', color: Colors.textSecondary },
  confirmBtn: {
    flex: 2, paddingVertical: 14, borderRadius: Radius.md,
    backgroundColor: Colors.morandiBlue, alignItems: 'center',
    shadowColor: Colors.morandiBlue, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35, shadowRadius: 10, elevation: 4,
  },
  confirmText: { fontSize: 15, fontWeight: '700', color: Colors.white },
});
