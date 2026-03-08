import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, TextInput, ScrollView, Pressable, StyleSheet, Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import Fuse from 'fuse.js';
import { Colors, Radius, Shadow } from '@/constants/tokens';
import { useUIStore } from '@/stores/uiStore';
import { useExerciseStore } from '@/stores/exerciseStore';
import { useUserStore } from '@/stores/userStore';
import { ExerciseDbEntry, ExerciseEntry } from '@/types/exercise';
import { EXERCISE_DATABASE, calcCaloriesBurned } from '@/data/exerciseDatabase';
import Toast from '@/components/ui/Toast';

// ─── Fuse.js setup ────────────────────────────────────────────────────────────
const fuse = new Fuse(EXERCISE_DATABASE, {
  keys: ['name', 'categoryLabel'],
  threshold: 0.35,
  minMatchCharLength: 1,
});

const CATEGORY_ORDER = ['cardio', 'strength', 'flexibility', 'sports', 'daily'] as const;
const CATEGORY_LABELS: Record<string, string> = {
  cardio: '有氧运动', strength: '力量训练',
  flexibility: '柔韧训练', sports: '球类运动', daily: '日常活动',
};

const DURATION_PRESETS = [10, 15, 20, 30, 45, 60, 90];

export default function AddExerciseScreen() {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<ExerciseDbEntry[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<ExerciseDbEntry | null>(null);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { showToast, toasts } = useUIStore();
  const { addExercise } = useExerciseStore();
  const { profile } = useUserStore();

  const weightKg = profile.weightKg || 65;
  const previewCalories = selectedExercise
    ? calcCaloriesBurned(selectedExercise.metValue, weightKg, durationMinutes)
    : 0;

  // ─── Debounced search ──────────────────────────────────────────────────────
  const handleSearchChange = useCallback((text: string) => {
    setSearch(text);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (!text.trim()) {
      setSearchResults([]);
      setHasSearched(false);
      return;
    }
    debounceTimer.current = setTimeout(() => {
      const results = fuse.search(text).map((r) => r.item);
      setSearchResults(results.slice(0, 30));
      setHasSearched(true);
    }, 300);
  }, []);

  const handleConfirmAdd = () => {
    if (!selectedExercise) return;
    const entry: ExerciseEntry = {
      id: `ex-${Date.now()}`,
      name: selectedExercise.name,
      category: selectedExercise.category,
      categoryLabel: selectedExercise.categoryLabel,
      durationMinutes,
      caloriesBurned: previewCalories,
      metValue: selectedExercise.metValue,
      emoji: selectedExercise.emoji,
      loggedAt: new Date().toISOString(),
    };
    addExercise(entry);
    showToast(`${selectedExercise.name} ${durationMinutes}分钟已记录，消耗 ${previewCalories} 大卡`);
    setSelectedExercise(null);
    setTimeout(() => router.back(), 700);
  };

  // Featured categories for quick pick
  const featuredByCategory = CATEGORY_ORDER.map((cat) => ({
    label: CATEGORY_LABELS[cat],
    items: EXERCISE_DATABASE.filter((e) => e.category === cat).slice(0, 3),
  }));

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
              <Path d="M15 18L9 12L15 6" stroke={Colors.textPrimary} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          </Pressable>
          <Text style={styles.title}>记录运动</Text>
        </View>

        {/* Search bar */}
        <View style={styles.searchBar}>
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
            <Circle cx={11} cy={11} r={8} stroke={Colors.textLight} strokeWidth={2} />
            <Line x1={21} y1={21} x2={16.65} y2={16.65} stroke={Colors.textLight} strokeWidth={2} strokeLinecap="round" />
          </Svg>
          <TextInput
            style={styles.searchInput}
            placeholder="搜索运动名称..."
            placeholderTextColor={Colors.textLight}
            value={search}
            onChangeText={handleSearchChange}
            returnKeyType="search"
            autoCorrect={false}
          />
          {search.length > 0 && (
            <Pressable onPress={() => { setSearch(''); setSearchResults([]); setHasSearched(false); }}>
              <Text style={styles.clearBtn}>✕</Text>
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {hasSearched ? (
          <>
            <Text style={styles.sectionLabel}>
              {searchResults.length > 0 ? `找到 ${searchResults.length} 个结果` : '未找到相关运动'}
            </Text>
            {searchResults.map((ex) => (
              <ExerciseRow key={ex.id} exercise={ex} onSelect={setSelectedExercise} />
            ))}
            {searchResults.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🔍</Text>
                <Text style={styles.emptyText}>试试"跑步"、"瑜伽"或"篮球"</Text>
              </View>
            )}
          </>
        ) : (
          featuredByCategory.map(({ label, items }) => (
            <View key={label}>
              <Text style={styles.sectionLabel}>{label}</Text>
              {items.map((ex) => (
                <ExerciseRow key={ex.id} exercise={ex} onSelect={setSelectedExercise} />
              ))}
            </View>
          ))
        )}
      </ScrollView>

      {/* Duration + confirm modal */}
      <Modal
        visible={selectedExercise !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedExercise(null)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBg} onPress={() => setSelectedExercise(null)} />
          <View style={[styles.modalSheet, { paddingBottom: insets.bottom + 16 }]}>
            {selectedExercise && (
              <>
                {/* Exercise header */}
                <View style={styles.modalHeader}>
                  <View style={[styles.modalIconBg, { backgroundColor: selectedExercise.iconBg }]}>
                    <Text style={styles.modalEmoji}>{selectedExercise.emoji}</Text>
                  </View>
                  <View style={styles.modalTitleBlock}>
                    <Text style={styles.modalName}>{selectedExercise.name}</Text>
                    <Text style={styles.modalCategory}>{selectedExercise.categoryLabel}</Text>
                  </View>
                  <Pressable onPress={() => setSelectedExercise(null)}>
                    <Text style={styles.modalClose}>✕</Text>
                  </Pressable>
                </View>

                {/* Calorie preview */}
                <View style={styles.caloriePreview}>
                  <Text style={styles.calorieNum}>{previewCalories}</Text>
                  <Text style={styles.calorieUnit}>千卡消耗</Text>
                </View>
                <Text style={styles.calorieNote}>
                  基于体重 {weightKg}kg · {durationMinutes} 分钟
                </Text>

                {/* Duration presets */}
                <Text style={styles.durationLabel}>运动时长（分钟）</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.presetRow}>
                    {DURATION_PRESETS.map((d) => (
                      <Pressable
                        key={d}
                        style={[styles.preset, durationMinutes === d && styles.presetActive]}
                        onPress={() => setDurationMinutes(d)}
                      >
                        <Text style={[styles.presetText, durationMinutes === d && styles.presetTextActive]}>
                          {d}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </ScrollView>

                <Pressable style={styles.confirmBtn} onPress={handleConfirmAdd}>
                  <Text style={styles.confirmText}>记录 {durationMinutes} 分钟 {selectedExercise.name}</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>

      {toasts.map((t) => (
        <Toast key={t.id} message={t.message} onDismiss={() => useUIStore.getState().dismissToast(t.id)} />
      ))}
    </View>
  );
}

function ExerciseRow({
  exercise, onSelect,
}: { exercise: ExerciseDbEntry; onSelect: (e: ExerciseDbEntry) => void }) {
  return (
    <Pressable style={styles.exerciseRow} onPress={() => onSelect(exercise)}>
      <View style={[styles.exerciseIconBg, { backgroundColor: exercise.iconBg }]}>
        <Text style={styles.exerciseEmoji}>{exercise.emoji}</Text>
      </View>
      <View style={styles.exerciseInfo}>
        <Text style={styles.exerciseName}>{exercise.name}</Text>
        <Text style={styles.exerciseMeta}>{exercise.categoryLabel} · MET {exercise.metValue}</Text>
      </View>
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
        <Path d="M9 18l6-6-6-6" stroke={Colors.textLight} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.warmWhite },
  header: { paddingHorizontal: 24, paddingBottom: 16 },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  backBtn: {
    width: 36, height: 36, backgroundColor: Colors.white, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', ...Shadow.cardSm,
  },
  title: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  searchBar: {
    backgroundColor: Colors.white, borderRadius: Radius.md, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 10, ...Shadow.cardSm,
  },
  searchInput: { flex: 1, fontSize: 15, color: Colors.textPrimary },
  clearBtn: { fontSize: 14, color: Colors.textLight, paddingHorizontal: 4 },
  scroll: { flex: 1, paddingHorizontal: 24 },
  sectionLabel: {
    fontSize: 13, fontWeight: '700', color: Colors.textSecondary,
    letterSpacing: 0.5, marginBottom: 10, marginTop: 16,
  },
  exerciseRow: {
    backgroundColor: Colors.white, borderRadius: Radius.md, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10, ...Shadow.cardSm,
  },
  exerciseIconBg: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  exerciseEmoji: { fontSize: 24 },
  exerciseInfo: { flex: 1 },
  exerciseName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  exerciseMeta: { fontSize: 11, color: Colors.textLight, marginTop: 2 },
  emptyState: { alignItems: 'center', paddingTop: 48, gap: 12 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: 14, color: Colors.textLight },
  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBg: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.35)' },
  modalSheet: {
    backgroundColor: Colors.warmWhite,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 24, paddingTop: 24, gap: 12,
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  modalIconBg: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  modalEmoji: { fontSize: 30 },
  modalTitleBlock: { flex: 1 },
  modalName: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  modalCategory: { fontSize: 12, color: Colors.textLight, marginTop: 2 },
  modalClose: { fontSize: 18, color: Colors.textLight, padding: 4 },
  caloriePreview: { flexDirection: 'row', alignItems: 'baseline', gap: 4, justifyContent: 'center', paddingVertical: 4 },
  calorieNum: { fontSize: 52, fontWeight: '800', color: Colors.morandiGreen },
  calorieUnit: { fontSize: 16, color: Colors.textSecondary, fontWeight: '600' },
  calorieNote: { textAlign: 'center', fontSize: 12, color: Colors.textLight, marginTop: -8 },
  durationLabel: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginTop: 4 },
  presetRow: { flexDirection: 'row', gap: 8, paddingVertical: 4 },
  preset: {
    paddingHorizontal: 18, paddingVertical: 10,
    backgroundColor: Colors.white, borderRadius: 20,
    borderWidth: 1.5, borderColor: Colors.sand,
  },
  presetActive: { backgroundColor: Colors.morandiGreen, borderColor: Colors.morandiGreen },
  presetText: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  presetTextActive: { color: Colors.white },
  confirmBtn: {
    backgroundColor: Colors.morandiGreen, borderRadius: Radius.md,
    paddingVertical: 16, alignItems: 'center', marginTop: 8,
    shadowColor: Colors.morandiGreen, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 12, elevation: 4,
  },
  confirmText: { fontSize: 16, fontWeight: '700', color: Colors.white },
});
