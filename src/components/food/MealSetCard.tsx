/**
 * MealSetCard.tsx — displays a saved meal set with inline item summary.
 * Tap "一键添加" → triggers onAddToDay. Long-press (or swipe icon) → onDelete.
 */

import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Colors, Radius, Shadow } from '@/constants/tokens';
import { MealSet } from '@/types/mealSet';

interface Props {
  set: MealSet;
  onAddToDay: (set: MealSet) => void;
  onDelete: (id: string) => void;
}

export default function MealSetCard({ set, onAddToDay, onDelete }: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Pressable style={styles.card} onPress={() => setExpanded((v) => !v)}>
      {/* ── Header row ─────────────────────────────────────────────────────── */}
      <View style={styles.header}>
        <View style={styles.iconWrap}>
          <Text style={styles.emoji}>{set.emoji}</Text>
        </View>

        <View style={styles.meta}>
          <Text style={styles.name}>{set.name}</Text>
          <Text style={styles.sub}>
            {set.items.length} 种食物 · {set.totalCalories} kcal
          </Text>
          {/* Macro summary row */}
          <View style={styles.macroRow}>
            <Text style={[styles.macro, { color: Colors.proteinText }]}>
              蛋白 {set.totalProtein}g
            </Text>
            <Text style={styles.dot}>·</Text>
            <Text style={[styles.macro, { color: Colors.carbsText }]}>
              碳水 {set.totalCarbs}g
            </Text>
            <Text style={styles.dot}>·</Text>
            <Text style={[styles.macro, { color: Colors.fatText }]}>
              脂肪 {set.totalFat}g
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          {/* Delete */}
          <Pressable
            hitSlop={10}
            onPress={() => onDelete(set.id)}
            style={styles.deleteBtn}
          >
            <Text style={styles.deleteIcon}>🗑️</Text>
          </Pressable>
          {/* Expand indicator */}
          <Text style={styles.chevron}>{expanded ? '▲' : '▼'}</Text>
        </View>
      </View>

      {/* ── Expanded item list ──────────────────────────────────────────────── */}
      {expanded && (
        <View style={styles.itemList}>
          {set.items.map((item, i) => (
            <View key={i} style={styles.itemRow}>
              <Text style={styles.itemEmoji}>{item.foodEmoji}</Text>
              <Text style={styles.itemName}>{item.foodName}</Text>
              <Text style={styles.itemWeight}>{item.weightLabel}</Text>
              <Text style={styles.itemCal}>{item.calories} kcal</Text>
            </View>
          ))}
        </View>
      )}

      {/* ── Add to day button ───────────────────────────────────────────────── */}
      <Pressable style={styles.addBtn} onPress={() => onAddToDay(set)}>
        <Text style={styles.addBtnText}>一键添加到今日</Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: 14,
    marginBottom: 12,
    gap: 10,
    ...Shadow.cardSm,
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  iconWrap: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: Colors.cream,
    alignItems: 'center', justifyContent: 'center',
  },
  emoji: { fontSize: 26 },
  meta: { flex: 1, gap: 3 },
  name: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  sub: { fontSize: 12, color: Colors.textSecondary },
  macroRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  macro: { fontSize: 11, fontWeight: '600' },
  dot: { fontSize: 10, color: Colors.textLight },
  actions: { alignItems: 'center', gap: 6 },
  deleteBtn: { padding: 4 },
  deleteIcon: { fontSize: 16 },
  chevron: { fontSize: 10, color: Colors.textLight },
  // Item list
  itemList: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.sand,
    paddingTop: 10,
    gap: 8,
  },
  itemRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  itemEmoji: { fontSize: 16, width: 22 },
  itemName: { flex: 1, fontSize: 13, color: Colors.textPrimary },
  itemWeight: { fontSize: 11, color: Colors.textLight },
  itemCal: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, width: 60, textAlign: 'right' },
  // Add button
  addBtn: {
    backgroundColor: Colors.morandiApricot,
    borderRadius: Radius.sm,
    paddingVertical: 10,
    alignItems: 'center',
    ...Shadow.addBtn,
  },
  addBtnText: { fontSize: 14, fontWeight: '700', color: Colors.white },
});
