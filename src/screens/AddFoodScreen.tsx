import React, { useState, useCallback, useRef, useMemo } from 'react';
import {
  View, Text, TextInput, ScrollView, Pressable, StyleSheet, Modal, KeyboardAvoidingView, Platform,
} from 'react-native';
import CameraRecognizeScreen, { AIFoodFormData } from '@/screens/CameraRecognizeScreen';
import BarcodeScannerModal from '@/components/food/BarcodeScannerModal';
import { BarcodeFoodData } from '@/utils/barcodeService';
import MealSetCard from '@/components/food/MealSetCard';
import { useMealSetStore } from '@/stores/mealSetStore';
import { MealSetItem } from '@/types/mealSet';
import { mealSetToFoodItems, buildMealSetItem } from '@/utils/mealSetUtils';
import { MealSet } from '@/types/mealSet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import Fuse from 'fuse.js';
import { Colors, Radius, Shadow } from '@/constants/tokens';
import { useUIStore } from '@/stores/uiStore';
import { useFoodStore } from '@/stores/foodStore';
import { FoodItem, MealType } from '@/types/food';
import Toast from '@/components/ui/Toast';
import { FOOD_DATABASE, FoodEntry, calcNutrition, FOOD_BY_NAME } from '@/data/foodDatabase';
import { localDateKey } from '@/utils/time';

// ─── Meal type config ─────────────────────────────────────────────────────────
const MEAL_OPTIONS: { value: MealType; label: string; emoji: string }[] = [
  { value: 'breakfast', label: '早餐', emoji: '🌅' },
  { value: 'lunch', label: '午餐', emoji: '☀️' },
  { value: 'dinner', label: '晚餐', emoji: '🌙' },
  { value: 'snack', label: '加餐', emoji: '🍎' },
];

// ─── Entry methods ────────────────────────────────────────────────────────────
const ENTRY_METHODS = [
  { id: 'camera', icon: '📸', name: 'AI 拍照识别', desc: '拍一张即可识别热量', bg: '#FFF0E8' },
  { id: 'voice', icon: '🎙️', name: '语音录入', desc: '说出来，我来记录', bg: '#F0F5FF' },
  { id: 'barcode', icon: '📦', name: '扫描条码', desc: '包装食品扫一下', bg: '#F0FFF4' },
  { id: 'custom', icon: '✏️', name: '手动创建', desc: '自定义食物营养', bg: '#FFF5F0' },
];

// Build last-7-days options at component mount time
function buildDateOptions() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return {
      key: localDateKey(d),
      label: i === 0 ? '今天' : i === 1 ? '昨天' : `${d.getMonth() + 1}/${d.getDate()}`,
    };
  });
}

// ─── Custom food form default ─────────────────────────────────────────────────
const DEFAULT_CUSTOM_FORM = {
  name: '',
  emoji: '🍽️',
  category: '自定义',
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
  defaultWeight: '100',
};

export default function AddFoodScreen() {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [selectedMeal, setSelectedMeal] = useState<MealType>('breakfast');
  const dateOptions = useMemo(() => buildDateOptions(), []);
  const [selectedDateKey, setSelectedDateKey] = useState(() => localDateKey());
  const [selectedFood, setSelectedFood] = useState<FoodEntry | null>(null);
  const [weightG, setWeightG] = useState(100);
  const [searchResults, setSearchResults] = useState<FoodEntry[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customForm, setCustomForm] = useState(DEFAULT_CUSTOM_FORM);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [showBarcodeModal, setShowBarcodeModal] = useState(false);
  // ── Meal Sets view ───────────────────────────────────────────────────────
  const [viewMode, setViewMode] = useState<'search' | 'sets'>('search');
  const { sets, addSet, removeSet, getSetsArray } = useMealSetStore();
  const mealSets = useMemo(() => getSetsArray(), [sets]);
  // ── Set builder modal ────────────────────────────────────────────────────
  const [showSetBuilder, setShowSetBuilder] = useState(false);
  const [builderName, setBuilderName] = useState('');
  const [builderEmoji, setBuilderEmoji] = useState('🍽️');
  const [builderItems, setBuilderItems] = useState<MealSetItem[]>([]);
  const [builderPickerSearch, setBuilderPickerSearch] = useState('');
  const [builderPickerResults, setBuilderPickerResults] = useState<FoodEntry[]>([]);
  const [builderPickingFood, setBuilderPickingFood] = useState<FoodEntry | null>(null);
  const [builderItemWeight, setBuilderItemWeight] = useState('100');
  const builderDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { showToast, toasts } = useUIStore();
  const {
    addFood, favorites, toggleFavorite, history: foodHistory,
    customFoods, addCustomFood, removeCustomFood,
  } = useFoodStore();

  // ─── Combined food database (static + custom) ─────────────────────────────
  const allFoodDatabase = useMemo(
    () => [...FOOD_DATABASE, ...customFoods],
    [customFoods]
  );

  // Dynamic Fuse instance — rebuilds when customFoods changes
  const fuse = useMemo(() => new Fuse(allFoodDatabase, {
    keys: ['name', 'category'],
    threshold: 0.35,
    minMatchCharLength: 1,
    includeScore: true,
  }), [allFoodDatabase]);

  // Combined name→entry lookup (static + custom)
  const allFoodByName = useMemo(() => {
    const map = new Map<string, FoodEntry>(FOOD_BY_NAME);
    for (const e of customFoods) map.set(e.name, e);
    return map;
  }, [customFoods]);

  // ─── Derived: favSet (O(1) lookup), recentEntries, favoriteEntries ─────────
  const favSet = useMemo(() => new Set(favorites), [favorites]);

  // Last 3 days unique foods, sorted most-recent-first; undefined-safe via Map
  const recentEntries = useMemo(() => {
    const seen = new Set<string>();
    const result: FoodEntry[] = [];
    for (let i = 0; i < 3; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = localDateKey(d);
      const items = foodHistory[key] ?? [];
      for (const item of [...items].reverse()) {
        if (!seen.has(item.name)) {
          seen.add(item.name);
          const entry = allFoodByName.get(item.name);
          if (entry) result.push(entry);
        }
      }
    }
    return result;
  }, [foodHistory, allFoodByName]);

  const favoriteEntries = useMemo(
    () => favorites
      .map((id) => allFoodDatabase.find((e) => e.id === id))
      .filter((e): e is FoodEntry => !!e),
    [favorites, allFoodDatabase]
  );

  // ─── Debounced search with score boost ────────────────────────────────────
  const handleSearchChange = useCallback((text: string) => {
    setSearch(text);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (!text.trim()) {
      setSearchResults([]);
      setHasSearched(false);
      return;
    }
    debounceTimer.current = setTimeout(() => {
      const recentNames = new Set(recentEntries.map((e) => e.name));
      const boosted = fuse.search(text)
        .map((r) => ({
          item: r.item,
          score: (r.score ?? 1)
            * (favSet.has(r.item.id) ? 0.5 : 1.0)
            * (recentNames.has(r.item.name) ? 0.7 : 1.0),
        }))
        .sort((a, b) => a.score - b.score)
        .map((r) => r.item);
      setSearchResults(boosted.slice(0, 30));
      setHasSearched(true);
    }, 300);
  }, [fuse, favSet, recentEntries]);

  const handleSelectFood = (food: FoodEntry) => {
    setSelectedFood(food);
    setWeightG(food.defaultWeight);
  };

  const handleConfirmAdd = () => {
    if (!selectedFood) return;
    const nutrition = calcNutrition(selectedFood, weightG);
    const mealLabel = MEAL_OPTIONS.find((m) => m.value === selectedMeal)?.label ?? '';
    const newFood: FoodItem = {
      id: `food-${Date.now()}`,
      name: selectedFood.name,
      emoji: selectedFood.emoji,
      iconBg: selectedFood.iconBg,
      weightG,
      weightLabel: `${weightG}g`,
      calories: nutrition.calories,
      protein: nutrition.protein,
      carbs: nutrition.carbs,
      fat: nutrition.fat,
      loggedAt: new Date().toISOString(),
      mealType: selectedMeal,
    };
    addFood(newFood, selectedDateKey);
    const dateLabel = dateOptions.find((d) => d.key === selectedDateKey)?.label ?? selectedDateKey;
    const suffix = selectedDateKey !== localDateKey() ? `（${dateLabel}）` : '';
    showToast(`${selectedFood.name} 已添加到${mealLabel}${suffix}`);
    setSelectedFood(null);
    setTimeout(() => router.back(), 600);
  };

  // ─── Meal Set: add all items to the selected day/meal ────────────────────
  const handleAddSetToDay = useCallback((set: MealSet) => {
    const foodItems = mealSetToFoodItems(set, selectedMeal, selectedDateKey);
    foodItems.forEach((item) => addFood(item, selectedDateKey));
    const mealLabel = MEAL_OPTIONS.find((m) => m.value === selectedMeal)?.label ?? '';
    const dateLabel = dateOptions.find((d) => d.key === selectedDateKey)?.label ?? selectedDateKey;
    const suffix = selectedDateKey !== localDateKey() ? `（${dateLabel}）` : '';
    showToast(`${set.name} 共 ${foodItems.length} 种食物已添加到${mealLabel}${suffix}`);
    setTimeout(() => router.back(), 700);
  }, [selectedMeal, selectedDateKey, addFood, dateOptions, showToast]);

  // ─── Set builder: debounced food search ───────────────────────────────────
  const handleBuilderSearchChange = useCallback((text: string) => {
    setBuilderPickerSearch(text);
    setBuilderPickingFood(null);
    if (builderDebounce.current) clearTimeout(builderDebounce.current);
    if (!text.trim()) { setBuilderPickerResults([]); return; }
    builderDebounce.current = setTimeout(() => {
      const results = fuse.search(text).slice(0, 15).map((r) => r.item);
      setBuilderPickerResults(results);
    }, 250);
  }, [fuse]);

  // ─── Set builder: confirm weight and add item snapshot to builder list ─────
  const handleBuilderConfirmItem = useCallback(() => {
    if (!builderPickingFood) return;
    const wg = parseInt(builderItemWeight);
    if (isNaN(wg) || wg <= 0) { showToast('请输入有效克重'); return; }
    const nutrition = calcNutrition(builderPickingFood, wg);
    const snapshot = buildMealSetItem(
      builderPickingFood.name,
      builderPickingFood.emoji,
      nutrition.calories,
      nutrition.protein,
      nutrition.carbs,
      nutrition.fat,
      wg,
    );
    setBuilderItems((prev) => [...prev, snapshot]);
    setBuilderPickingFood(null);
    setBuilderPickerSearch('');
    setBuilderPickerResults([]);
    setBuilderItemWeight('100');
  }, [builderPickingFood, builderItemWeight, showToast]);

  // ─── Set builder: save and persist the meal set ───────────────────────────
  const handleSaveMealSet = useCallback(() => {
    if (!builderName.trim()) { showToast('请输入套餐名称'); return; }
    if (builderItems.length === 0) { showToast('请至少添加一种食物'); return; }
    addSet(builderName.trim(), builderEmoji, builderItems);
    setBuilderName('');
    setBuilderEmoji('🍽️');
    setBuilderItems([]);
    setBuilderPickerSearch('');
    setBuilderPickerResults([]);
    setShowSetBuilder(false);
    showToast(`套餐「${builderName.trim()}」已保存`);
  }, [builderName, builderEmoji, builderItems, addSet, showToast]);

  // ─── AI camera: pre-fill CustomFoodForm with recognized item ─────────────
  const handleAIFoodSelected = useCallback((data: AIFoodFormData) => {
    setCustomForm({
      name: data.name,
      emoji: data.emoji,
      category: 'AI识别',
      calories: data.calories,
      protein: data.protein,
      carbs: data.carbs,
      fat: data.fat,
      defaultWeight: data.defaultWeight,
    });
    setShowCameraModal(false);
    setShowCustomModal(true);
  }, []);

  // ─── Barcode: pre-fill CustomFoodForm with scanned product ──────────────
  const handleBarcodeFound = useCallback((data: BarcodeFoodData) => {
    setCustomForm({
      name: data.name,
      emoji: data.emoji,
      category: '条码识别',
      calories: data.calories,
      protein: data.protein,
      carbs: data.carbs,
      fat: data.fat,
      defaultWeight: data.defaultWeight,
    });
    setShowBarcodeModal(false);
    setShowCustomModal(true);
  }, []);

  // ─── Custom food creation ─────────────────────────────────────────────────
  const handleCreateCustomFood = () => {
    if (!customForm.name.trim()) { showToast('请输入食物名称'); return; }
    const cal = parseFloat(customForm.calories);
    const pro = parseFloat(customForm.protein);
    const car = parseFloat(customForm.carbs);
    const fat = parseFloat(customForm.fat);
    const wt = parseInt(customForm.defaultWeight);
    if (isNaN(cal) || cal < 0) { showToast('请输入有效热量（≥0）'); return; }
    if (isNaN(pro) || pro < 0) { showToast('请输入有效蛋白质（≥0）'); return; }
    if (isNaN(car) || car < 0) { showToast('请输入有效碳水（≥0）'); return; }
    if (isNaN(fat) || fat < 0) { showToast('请输入有效脂肪（≥0）'); return; }
    const entry: FoodEntry = {
      id: `custom_${Date.now()}`,
      name: customForm.name.trim(),
      emoji: customForm.emoji.trim() || '🍽️',
      category: customForm.category.trim() || '自定义',
      calories: Math.round(cal),
      protein: Math.round(pro * 10) / 10,
      carbs: Math.round(car * 10) / 10,
      fat: Math.round(fat * 10) / 10,
      defaultWeight: isNaN(wt) || wt <= 0 ? 100 : wt,
      iconBg: '#F0EDFF',
    };
    addCustomFood(entry);
    setCustomForm(DEFAULT_CUSTOM_FORM);
    setShowCustomModal(false);
    showToast(`${entry.name} 已创建`);
  };

  const nutrition = selectedFood ? calcNutrition(selectedFood, weightG) : null;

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
          <Text style={styles.title}>添加食物</Text>
        </View>

        {/* Date selector — last 7 days */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.mealScroll} contentContainerStyle={styles.mealContent}>
          {dateOptions.map((d) => (
            <Pressable
              key={d.key}
              style={[styles.mealTab, selectedDateKey === d.key && styles.mealTabActive]}
              onPress={() => setSelectedDateKey(d.key)}
            >
              <Text style={[styles.mealTabLabel, selectedDateKey === d.key && styles.mealTabLabelActive]}>
                {d.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Meal type selector */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.mealScroll} contentContainerStyle={styles.mealContent}>
          {MEAL_OPTIONS.map((m) => (
            <Pressable
              key={m.value}
              style={[styles.mealTab, selectedMeal === m.value && styles.mealTabActive]}
              onPress={() => setSelectedMeal(m.value)}
            >
              <Text style={styles.mealTabEmoji}>{m.emoji}</Text>
              <Text style={[styles.mealTabLabel, selectedMeal === m.value && styles.mealTabLabelActive]}>
                {m.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* View mode tabs: 搜索 | 套餐 */}
        <View style={styles.viewModeTabs}>
          {(['search', 'sets'] as const).map((mode) => (
            <Pressable
              key={mode}
              style={[styles.viewModeTab, viewMode === mode && styles.viewModeTabActive]}
              onPress={() => { setViewMode(mode); setHasSearched(false); setSearch(''); setSearchResults([]); }}
            >
              <Text style={[styles.viewModeLabel, viewMode === mode && styles.viewModeLabelActive]}>
                {mode === 'search' ? '🔍 搜索食物' : '🍱 我的套餐'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Search bar — only visible in search mode */}
        {viewMode === 'search' && (
          <View style={styles.searchBar}>
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
              <Circle cx={11} cy={11} r={8} stroke={Colors.textLight} strokeWidth={2} />
              <Line x1={21} y1={21} x2={16.65} y2={16.65} stroke={Colors.textLight} strokeWidth={2} strokeLinecap="round" />
            </Svg>
            <TextInput
              style={styles.searchInput}
              placeholder="搜索食物名称..."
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
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Meal Sets view ─────────────────────────────────────────────── */}
        {viewMode === 'sets' ? (
          <>
            {mealSets.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🍱</Text>
                <Text style={styles.emptyText}>还没有套餐，创建一个吧！</Text>
              </View>
            ) : (
              mealSets.map((s) => (
                <MealSetCard
                  key={s.id}
                  set={s}
                  onAddToDay={handleAddSetToDay}
                  onDelete={removeSet}
                />
              ))
            )}
            <Pressable style={styles.newSetBtn} onPress={() => {
              setBuilderName(''); setBuilderEmoji('🍽️');
              setBuilderItems([]); setBuilderPickerSearch('');
              setBuilderPickerResults([]); setBuilderPickingFood(null);
              setBuilderItemWeight('100'); setShowSetBuilder(true);
            }}>
              <Text style={styles.newSetBtnText}>＋ 创建新套餐</Text>
            </Pressable>
          </>
        ) : hasSearched ? (
          <>
            <Text style={styles.sectionLabel}>
              {searchResults.length > 0 ? `找到 ${searchResults.length} 个结果` : '未找到相关食物'}
            </Text>
            {searchResults.map((food) => (
              <FoodRow
                key={food.id}
                food={food}
                onSelect={handleSelectFood}
                isFavorite={favSet.has(food.id)}
                onToggleFavorite={() => toggleFavorite(food.id)}
                isCustom={food.id.startsWith('custom_')}
                onRemoveCustom={food.id.startsWith('custom_') ? () => removeCustomFood(food.id) : undefined}
              />
            ))}
            {searchResults.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🔍</Text>
                <Text style={styles.emptyText}>试试"鸡蛋"、"米饭"或"苹果"</Text>
                <Pressable style={styles.createBtn} onPress={() => setShowCustomModal(true)}>
                  <Text style={styles.createBtnText}>+ 手动创建食物</Text>
                </Pressable>
              </View>
            )}
          </>
        ) : (
          <>
            <View style={styles.methodsGrid}>
              {ENTRY_METHODS.map((m) => (
                <Pressable
                  key={m.id}
                  style={styles.methodCard}
                  onPress={() => {
                    if (m.id === 'custom') {
                      setShowCustomModal(true);
                    } else if (m.id === 'camera') {
                      setShowCameraModal(true);
                    } else if (m.id === 'barcode') {
                      setShowBarcodeModal(true);
                    } else {
                      showToast(`${m.name}启动中...`);
                    }
                  }}
                >
                  <View style={[styles.methodIcon, { backgroundColor: m.bg }]}>
                    <Text style={styles.methodEmoji}>{m.icon}</Text>
                  </View>
                  <Text style={styles.methodName}>{m.name}</Text>
                  <Text style={styles.methodDesc}>{m.desc}</Text>
                </Pressable>
              ))}
            </View>

            {/* Recent foods — last 3 days, deduplicated */}
            <Text style={styles.sectionLabel}>最近使用</Text>
            {recentEntries.length > 0 ? (
              recentEntries.map((food) => (
                <FoodRow
                  key={food.id}
                  food={food}
                  onSelect={handleSelectFood}
                  isFavorite={favSet.has(food.id)}
                  onToggleFavorite={() => toggleFavorite(food.id)}
                  isCustom={food.id.startsWith('custom_')}
                />
              ))
            ) : (
              <View style={styles.emptyHint}>
                <Text style={styles.emptyHintText}>暂无最近记录，搜索添加第一条吧 🍽️</Text>
              </View>
            )}

            {/* Favorites section */}
            <Text style={styles.sectionLabel}>我的收藏</Text>
            {favoriteEntries.length > 0 ? (
              favoriteEntries.map((food) => (
                <FoodRow
                  key={food.id}
                  food={food}
                  onSelect={handleSelectFood}
                  isFavorite={true}
                  onToggleFavorite={() => toggleFavorite(food.id)}
                  isCustom={food.id.startsWith('custom_')}
                />
              ))
            ) : (
              <View style={styles.emptyHint}>
                <Text style={styles.emptyHintText}>点击食物右侧 ♡ 收藏常吃的食物</Text>
              </View>
            )}

            {/* Custom foods section */}
            {customFoods.length > 0 && (
              <>
                <View style={styles.sectionRow}>
                  <Text style={styles.sectionLabel}>我的自定义食物</Text>
                </View>
                {customFoods.map((food) => (
                  <FoodRow
                    key={food.id}
                    food={food}
                    onSelect={handleSelectFood}
                    isFavorite={favSet.has(food.id)}
                    onToggleFavorite={() => toggleFavorite(food.id)}
                    isCustom={true}
                    onRemoveCustom={() => removeCustomFood(food.id)}
                  />
                ))}
              </>
            )}
          </>
        )}
      </ScrollView>

      {/* Food detail modal */}
      <Modal visible={selectedFood !== null} transparent animationType="slide" onRequestClose={() => setSelectedFood(null)}>
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBg} onPress={() => setSelectedFood(null)} />
          <View style={[styles.modalSheet, { paddingBottom: insets.bottom + 16 }]}>
            {selectedFood && nutrition && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalEmoji}>{selectedFood.emoji}</Text>
                  <View style={styles.modalTitleBlock}>
                    <Text style={styles.modalName}>{selectedFood.name}</Text>
                    <Text style={styles.modalCategory}>{selectedFood.category}</Text>
                  </View>
                  <Pressable onPress={() => setSelectedFood(null)}>
                    <Text style={styles.modalClose}>✕</Text>
                  </Pressable>
                </View>

                {/* Calories */}
                <View style={styles.caloriePreview}>
                  <Text style={styles.calorieNum}>{nutrition.calories}</Text>
                  <Text style={styles.calorieUnit}>千卡</Text>
                </View>

                {/* Macros */}
                <View style={styles.macroRow}>
                  {([
                    { label: '蛋白质', value: nutrition.protein, color: Colors.proteinText },
                    { label: '碳水', value: nutrition.carbs, color: Colors.carbsText },
                    { label: '脂肪', value: nutrition.fat, color: Colors.fatText },
                  ] as const).map((m) => (
                    <View key={m.label} style={styles.macroItem}>
                      <Text style={[styles.macroValue, { color: m.color }]}>{m.value}<Text style={styles.macroUnit}>g</Text></Text>
                      <Text style={styles.macroLabel}>{m.label}</Text>
                    </View>
                  ))}
                </View>

                {/* Weight slider */}
                <Text style={styles.sliderLabel}>
                  份量：<Text style={styles.sliderHighlight}>{weightG}g</Text>
                </Text>
                <WeightSlider value={weightG} onChange={setWeightG} />

                {/* Quick presets */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.presetRow}>
                    {[50, 100, 150, 200, 250, 300, 400, 500].map((w) => (
                      <Pressable key={w} style={[styles.preset, weightG === w && styles.presetActive]} onPress={() => setWeightG(w)}>
                        <Text style={[styles.presetText, weightG === w && styles.presetTextActive]}>{w}g</Text>
                      </Pressable>
                    ))}
                  </View>
                </ScrollView>

                <Pressable style={styles.confirmBtn} onPress={handleConfirmAdd}>
                  <Text style={styles.confirmText}>
                    添加到{MEAL_OPTIONS.find((m) => m.value === selectedMeal)?.label}
                  </Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Custom food creation modal */}
      <Modal visible={showCustomModal} transparent animationType="slide" onRequestClose={() => setShowCustomModal(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable style={styles.modalBg} onPress={() => setShowCustomModal(false)} />
          <View style={[styles.modalSheet, styles.customModalSheet, { paddingBottom: insets.bottom + 16 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalEmoji}>✏️</Text>
              <Text style={[styles.modalName, { flex: 1 }]}>创建自定义食物</Text>
              <Pressable onPress={() => setShowCustomModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Name + Emoji row */}
              <View style={styles.customRow}>
                <View style={[styles.customField, { flex: 1 }]}>
                  <Text style={styles.customLabel}>食物名称 *</Text>
                  <TextInput
                    style={styles.customInput}
                    placeholder="例：自制燕麦饼"
                    placeholderTextColor={Colors.textLight}
                    value={customForm.name}
                    onChangeText={(v) => setCustomForm((f) => ({ ...f, name: v }))}
                  />
                </View>
                <View style={styles.customFieldSmall}>
                  <Text style={styles.customLabel}>图标</Text>
                  <TextInput
                    style={[styles.customInput, styles.emojiInput]}
                    value={customForm.emoji}
                    onChangeText={(v) => setCustomForm((f) => ({ ...f, emoji: v }))}
                    maxLength={2}
                  />
                </View>
              </View>

              <View style={styles.customField}>
                <Text style={styles.customLabel}>分类</Text>
                <TextInput
                  style={styles.customInput}
                  placeholder="例：主食、肉类、甜点"
                  placeholderTextColor={Colors.textLight}
                  value={customForm.category}
                  onChangeText={(v) => setCustomForm((f) => ({ ...f, category: v }))}
                />
              </View>

              <Text style={styles.customSectionTitle}>每 100g 营养数据</Text>

              <View style={styles.customRow}>
                <View style={[styles.customField, { flex: 1 }]}>
                  <Text style={styles.customLabel}>热量 (kcal) *</Text>
                  <TextInput
                    style={styles.customInput}
                    placeholder="0"
                    placeholderTextColor={Colors.textLight}
                    value={customForm.calories}
                    onChangeText={(v) => setCustomForm((f) => ({ ...f, calories: v }))}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={[styles.customField, { flex: 1 }]}>
                  <Text style={styles.customLabel}>默认份量 (g)</Text>
                  <TextInput
                    style={styles.customInput}
                    placeholder="100"
                    placeholderTextColor={Colors.textLight}
                    value={customForm.defaultWeight}
                    onChangeText={(v) => setCustomForm((f) => ({ ...f, defaultWeight: v }))}
                    keyboardType="number-pad"
                  />
                </View>
              </View>

              <View style={styles.customRow}>
                <View style={[styles.customField, { flex: 1 }]}>
                  <Text style={[styles.customLabel, { color: Colors.proteinText }]}>蛋白质 (g) *</Text>
                  <TextInput
                    style={styles.customInput}
                    placeholder="0"
                    placeholderTextColor={Colors.textLight}
                    value={customForm.protein}
                    onChangeText={(v) => setCustomForm((f) => ({ ...f, protein: v }))}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={[styles.customField, { flex: 1 }]}>
                  <Text style={[styles.customLabel, { color: Colors.carbsText }]}>碳水 (g) *</Text>
                  <TextInput
                    style={styles.customInput}
                    placeholder="0"
                    placeholderTextColor={Colors.textLight}
                    value={customForm.carbs}
                    onChangeText={(v) => setCustomForm((f) => ({ ...f, carbs: v }))}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={[styles.customField, { flex: 1 }]}>
                  <Text style={[styles.customLabel, { color: Colors.fatText }]}>脂肪 (g) *</Text>
                  <TextInput
                    style={styles.customInput}
                    placeholder="0"
                    placeholderTextColor={Colors.textLight}
                    value={customForm.fat}
                    onChangeText={(v) => setCustomForm((f) => ({ ...f, fat: v }))}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>
            </ScrollView>

            <Pressable style={styles.confirmBtn} onPress={handleCreateCustomFood}>
              <Text style={styles.confirmText}>创建食物</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {toasts.map((t) => (
        <Toast key={t.id} message={t.message} onDismiss={() => useUIStore.getState().dismissToast(t.id)} />
      ))}

      {/* Set Builder Modal */}
      <Modal visible={showSetBuilder} transparent animationType="slide" onRequestClose={() => setShowSetBuilder(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable style={styles.modalBg} onPress={() => setShowSetBuilder(false)} />
          <View style={[styles.modalSheet, styles.customModalSheet, { paddingBottom: insets.bottom + 16 }]}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalEmoji}>🍱</Text>
              <Text style={[styles.modalName, { flex: 1 }]}>创建套餐</Text>
              <Pressable onPress={() => setShowSetBuilder(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {/* Name + emoji row */}
              <View style={styles.customRow}>
                <View style={[styles.customField, { flex: 1 }]}>
                  <Text style={styles.customLabel}>套餐名称 *</Text>
                  <TextInput
                    style={styles.customInput}
                    placeholder="例：能量早餐"
                    placeholderTextColor={Colors.textLight}
                    value={builderName}
                    onChangeText={setBuilderName}
                  />
                </View>
                <View style={styles.customFieldSmall}>
                  <Text style={styles.customLabel}>图标</Text>
                  <TextInput
                    style={[styles.customInput, styles.emojiInput]}
                    value={builderEmoji}
                    onChangeText={setBuilderEmoji}
                    maxLength={2}
                  />
                </View>
              </View>

              {/* Items already added */}
              {builderItems.length > 0 && (
                <>
                  <Text style={styles.customSectionTitle}>已添加食物（{builderItems.length}）</Text>
                  {builderItems.map((item, i) => (
                    <View key={i} style={styles.builderItem}>
                      <Text style={styles.builderItemEmoji}>{item.foodEmoji}</Text>
                      <Text style={styles.builderItemName}>{item.foodName}</Text>
                      <Text style={styles.builderItemMeta}>{item.weightLabel} · {item.calories}kcal</Text>
                      <Pressable hitSlop={8} onPress={() => setBuilderItems((prev) => prev.filter((_, j) => j !== i))}>
                        <Text style={styles.builderItemRemove}>✕</Text>
                      </Pressable>
                    </View>
                  ))}
                </>
              )}

              {/* Food picker for builder */}
              <Text style={styles.customSectionTitle}>搜索并添加食物</Text>
              <View style={[styles.searchBar, { marginBottom: 8 }]}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="搜索食物..."
                  placeholderTextColor={Colors.textLight}
                  value={builderPickerSearch}
                  onChangeText={handleBuilderSearchChange}
                  autoCorrect={false}
                />
                {builderPickerSearch.length > 0 && (
                  <Pressable onPress={() => { setBuilderPickerSearch(''); setBuilderPickerResults([]); setBuilderPickingFood(null); }}>
                    <Text style={styles.clearBtn}>✕</Text>
                  </Pressable>
                )}
              </View>

              {/* Weight confirm row (appears after selecting a food) */}
              {builderPickingFood && (
                <View style={styles.builderWeightRow}>
                  <Text style={styles.builderPickName}>{builderPickingFood.emoji} {builderPickingFood.name}</Text>
                  <TextInput
                    style={styles.builderWeightInput}
                    value={builderItemWeight}
                    onChangeText={setBuilderItemWeight}
                    keyboardType="number-pad"
                    placeholder="100"
                    placeholderTextColor={Colors.textLight}
                  />
                  <Text style={styles.builderWeightUnit}>g</Text>
                  <Pressable style={styles.builderConfirmBtn} onPress={handleBuilderConfirmItem}>
                    <Text style={styles.builderConfirmText}>✓</Text>
                  </Pressable>
                </View>
              )}

              {/* Picker results */}
              {builderPickerResults.map((food) => (
                <Pressable
                  key={food.id}
                  style={[styles.foodRow, builderPickingFood?.id === food.id && styles.builderRowSelected]}
                  onPress={() => { setBuilderPickingFood(food); setBuilderItemWeight(String(food.defaultWeight)); }}
                >
                  <View style={[styles.foodIconBg, { backgroundColor: food.iconBg }]}>
                    <Text style={styles.foodEmoji}>{food.emoji}</Text>
                  </View>
                  <View style={styles.foodInfo}>
                    <Text style={styles.foodName}>{food.name}</Text>
                    <Text style={styles.foodMeta}>{food.category} · 每100g {food.calories}kcal</Text>
                  </View>
                  <Text style={styles.foodCal}>{food.calories}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <Pressable style={styles.confirmBtn} onPress={handleSaveMealSet}>
              <Text style={styles.confirmText}>保存套餐</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <CameraRecognizeScreen
        visible={showCameraModal}
        onClose={() => setShowCameraModal(false)}
        onSelectItem={handleAIFoodSelected}
        onNoApiKey={() => {
          setShowCameraModal(false);
          showToast('请先在"我的"页面配置 Claude API Key');
        }}
      />

      <BarcodeScannerModal
        visible={showBarcodeModal}
        onClose={() => setShowBarcodeModal(false)}
        onProductFound={handleBarcodeFound}
      />
    </View>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function FoodRow({
  food, onSelect, isFavorite, onToggleFavorite, isCustom, onRemoveCustom,
}: {
  food: FoodEntry;
  onSelect: (f: FoodEntry) => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  isCustom?: boolean;
  onRemoveCustom?: () => void;
}) {
  return (
    <Pressable style={styles.foodRow} onPress={() => onSelect(food)}>
      <View style={[styles.foodIconBg, { backgroundColor: food.iconBg }]}>
        <Text style={styles.foodEmoji}>{food.emoji}</Text>
      </View>
      <View style={styles.foodInfo}>
        <View style={styles.foodNameRow}>
          <Text style={styles.foodName}>{food.name}</Text>
          {isCustom && <Text style={styles.customBadge}>自定义</Text>}
        </View>
        <Text style={styles.foodMeta}>{food.category} · 每100g {food.calories}kcal</Text>
      </View>
      <Text style={styles.foodCal}>{food.calories}</Text>
      {onToggleFavorite && (
        <Pressable onPress={onToggleFavorite} hitSlop={8} style={styles.heartBtn}>
          <Text style={[styles.heartIcon, isFavorite && styles.heartIconActive]}>
            {isFavorite ? '♥' : '♡'}
          </Text>
        </Pressable>
      )}
      {onRemoveCustom && (
        <Pressable onPress={onRemoveCustom} hitSlop={8} style={styles.removeBtn}>
          <Text style={styles.removeIcon}>🗑️</Text>
        </Pressable>
      )}
    </Pressable>
  );
}

function WeightSlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const min = 5;
  const max = 1000;
  const trackWidth = 280;
  const pct = (value - min) / (max - min);
  const thumbX = Math.round(pct * trackWidth);

  return (
    <View style={ws.container}>
      <View
        style={ws.track}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={(e) => {
          const x = e.nativeEvent.locationX;
          const newPct = Math.min(Math.max(x / trackWidth, 0), 1);
          onChange(Math.round(min + newPct * (max - min)));
        }}
        onResponderMove={(e) => {
          const x = e.nativeEvent.locationX;
          const newPct = Math.min(Math.max(x / trackWidth, 0), 1);
          onChange(Math.round(min + newPct * (max - min)));
        }}
      >
        <View style={[ws.fill, { width: thumbX }]} />
        <View style={[ws.thumb, { left: thumbX - 12 }]} />
      </View>
      <View style={ws.labels}>
        <Text style={ws.labelText}>{min}g</Text>
        <Text style={ws.labelText}>{max}g</Text>
      </View>
    </View>
  );
}

const ws = StyleSheet.create({
  container: { alignItems: 'center', marginVertical: 8 },
  track: {
    width: 280, height: 6, backgroundColor: Colors.sand, borderRadius: 3,
    position: 'relative', justifyContent: 'center',
  },
  fill: {
    position: 'absolute', left: 0, top: 0, height: 6,
    backgroundColor: Colors.morandiApricot, borderRadius: 3,
  },
  thumb: {
    position: 'absolute', top: -9, width: 24, height: 24, borderRadius: 12,
    backgroundColor: Colors.white, borderWidth: 2.5, borderColor: Colors.morandiApricot,
    shadowColor: '#3D2B1F', shadowOpacity: 0.08, shadowRadius: 4, elevation: 3,
  },
  labels: { flexDirection: 'row', justifyContent: 'space-between', width: 280, marginTop: 6 },
  labelText: { fontSize: 11, color: Colors.textLight },
});

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.warmWhite },
  header: { paddingHorizontal: 24, paddingBottom: 16 },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  backBtn: {
    width: 36, height: 36, backgroundColor: Colors.white, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', ...Shadow.cardSm,
  },
  title: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  mealScroll: { marginBottom: 14 },
  mealContent: { gap: 8, paddingRight: 4 },
  mealTab: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 8, paddingHorizontal: 14,
    backgroundColor: Colors.white, borderRadius: 20,
    borderWidth: 1.5, borderColor: 'transparent', ...Shadow.cardSm,
  },
  mealTabActive: { borderColor: Colors.morandiApricot, backgroundColor: '#FFF8F3' },
  mealTabEmoji: { fontSize: 14 },
  mealTabLabel: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  mealTabLabelActive: { color: Colors.morandiApricot },
  searchBar: {
    backgroundColor: Colors.white, borderRadius: Radius.md, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 10, ...Shadow.cardSm,
  },
  searchInput: { flex: 1, fontSize: 15, color: Colors.textPrimary },
  clearBtn: { fontSize: 14, color: Colors.textLight, paddingHorizontal: 4 },
  scroll: { flex: 1, paddingHorizontal: 24 },
  sectionLabel: {
    fontSize: 13, fontWeight: '700', color: Colors.textSecondary,
    letterSpacing: 0.5, marginBottom: 12, marginTop: 8,
  },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  methodsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
  methodCard: {
    width: '47%', backgroundColor: Colors.white, borderRadius: Radius.md,
    padding: 18, gap: 10, ...Shadow.cardSm,
  },
  methodIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  methodEmoji: { fontSize: 24 },
  methodName: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  methodDesc: { fontSize: 11, color: Colors.textLight },
  foodRow: {
    backgroundColor: Colors.white, borderRadius: Radius.md, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10, ...Shadow.cardSm,
  },
  foodIconBg: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  foodEmoji: { fontSize: 24 },
  foodInfo: { flex: 1 },
  foodNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  foodName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  customBadge: {
    fontSize: 10, fontWeight: '700', color: Colors.morandiBlue,
    backgroundColor: '#EAF2FF', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8,
  },
  foodMeta: { fontSize: 11, color: Colors.textLight, marginTop: 2 },
  foodCal: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  heartBtn: { paddingLeft: 6 },
  heartIcon: { fontSize: 18, color: Colors.textLight },
  heartIconActive: { color: Colors.morandiRose },
  removeBtn: { paddingLeft: 4 },
  removeIcon: { fontSize: 16 },
  emptyState: { alignItems: 'center', paddingTop: 48, gap: 12 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: 14, color: Colors.textLight },
  createBtn: {
    marginTop: 8, paddingHorizontal: 20, paddingVertical: 10,
    backgroundColor: Colors.morandiApricot, borderRadius: 20,
  },
  createBtnText: { fontSize: 14, fontWeight: '700', color: Colors.white },
  emptyHint: { paddingVertical: 12, paddingHorizontal: 4, marginBottom: 4 },
  emptyHintText: { fontSize: 13, color: Colors.textLight, textAlign: 'center' },
  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBg: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.35)' },
  modalSheet: {
    backgroundColor: Colors.warmWhite,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 24, paddingTop: 24, gap: 12,
  },
  customModalSheet: { maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  modalEmoji: { fontSize: 36 },
  modalTitleBlock: { flex: 1 },
  modalName: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  modalCategory: { fontSize: 12, color: Colors.textLight, marginTop: 2 },
  modalClose: { fontSize: 18, color: Colors.textLight, padding: 4 },
  caloriePreview: { flexDirection: 'row', alignItems: 'baseline', gap: 4, justifyContent: 'center', paddingVertical: 8 },
  calorieNum: { fontSize: 48, fontWeight: '800', color: Colors.morandiApricot },
  calorieUnit: { fontSize: 16, color: Colors.textSecondary, fontWeight: '600' },
  macroRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 4 },
  macroItem: { alignItems: 'center', gap: 4 },
  macroValue: { fontSize: 18, fontWeight: '700' },
  macroUnit: { fontSize: 11, fontWeight: '400' },
  macroLabel: { fontSize: 11, color: Colors.textLight },
  sliderLabel: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  sliderHighlight: { color: Colors.morandiApricot, fontWeight: '700' },
  presetRow: { flexDirection: 'row', gap: 8, paddingVertical: 4 },
  preset: {
    paddingHorizontal: 14, paddingVertical: 8,
    backgroundColor: Colors.white, borderRadius: 20,
    borderWidth: 1.5, borderColor: Colors.sand,
  },
  presetActive: { backgroundColor: Colors.morandiApricot, borderColor: Colors.morandiApricot },
  presetText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  presetTextActive: { color: Colors.white },
  confirmBtn: {
    backgroundColor: Colors.morandiApricot, borderRadius: Radius.md,
    paddingVertical: 16, alignItems: 'center', marginTop: 8, ...Shadow.addBtn,
  },
  confirmText: { fontSize: 16, fontWeight: '700', color: Colors.white },
  // Custom food form
  customRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  customField: { marginBottom: 12 },
  customFieldSmall: { width: 72 },
  customLabel: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, marginBottom: 6 },
  customInput: {
    backgroundColor: Colors.white, borderRadius: Radius.sm, padding: 12,
    fontSize: 14, color: Colors.textPrimary, borderWidth: 1.5, borderColor: Colors.sand,
  },
  emojiInput: { textAlign: 'center', fontSize: 22 },
  customSectionTitle: {
    fontSize: 13, fontWeight: '700', color: Colors.textSecondary,
    marginBottom: 12, marginTop: 4, letterSpacing: 0.5,
  },
  // ── View-mode tab switcher ────────────────────────────────────────────────
  viewModeTabs: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  viewModeTab: {
    flex: 1, paddingVertical: 9, borderRadius: 20,
    backgroundColor: Colors.white, alignItems: 'center',
    borderWidth: 1.5, borderColor: 'transparent', ...Shadow.cardSm,
  },
  viewModeTabActive: { borderColor: Colors.morandiApricot, backgroundColor: '#FFF8F3' },
  viewModeLabel: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  viewModeLabelActive: { color: Colors.morandiApricot },
  // ── Meal Sets list ────────────────────────────────────────────────────────
  newSetBtn: {
    marginTop: 8, paddingVertical: 14, borderRadius: Radius.md,
    borderWidth: 1.5, borderColor: Colors.morandiApricot,
    borderStyle: 'dashed', alignItems: 'center',
  },
  newSetBtnText: { fontSize: 14, fontWeight: '700', color: Colors.morandiApricot },
  // ── Set Builder modal items ───────────────────────────────────────────────
  builderItem: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.cream, borderRadius: Radius.sm,
    padding: 10, marginBottom: 6,
  },
  builderItemEmoji: { fontSize: 18, width: 24 },
  builderItemName: { flex: 1, fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  builderItemMeta: { fontSize: 11, color: Colors.textLight },
  builderItemRemove: { fontSize: 14, color: Colors.textLight, paddingLeft: 4 },
  builderWeightRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#FFF8F3', borderRadius: Radius.sm,
    padding: 10, marginBottom: 10,
    borderWidth: 1.5, borderColor: Colors.morandiApricot,
  },
  builderPickName: { flex: 1, fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  builderWeightInput: {
    width: 60, borderWidth: 1.5, borderColor: Colors.sand,
    borderRadius: 8, padding: 6, fontSize: 14,
    color: Colors.textPrimary, textAlign: 'center',
    backgroundColor: Colors.white,
  },
  builderWeightUnit: { fontSize: 13, color: Colors.textSecondary },
  builderConfirmBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.morandiApricot,
    alignItems: 'center', justifyContent: 'center',
  },
  builderConfirmText: { fontSize: 16, fontWeight: '700', color: Colors.white },
  builderRowSelected: { borderWidth: 1.5, borderColor: Colors.morandiApricot },
});
