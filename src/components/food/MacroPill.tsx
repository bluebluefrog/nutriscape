import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/tokens';

type MacroType = 'protein' | 'carbs' | 'fat';

interface MacroPillProps {
  type: MacroType;
  value: number;
  unit?: string;
}

const MACRO_CONFIG: Record<MacroType, { label: string; bg: string; color: string }> = {
  protein: { label: '蛋白', bg: Colors.proteinBg, color: Colors.proteinText },
  carbs: { label: '碳水', bg: Colors.carbsBg, color: Colors.carbsText },
  fat: { label: '脂肪', bg: Colors.fatBg, color: Colors.fatText },
};

export default function MacroPill({ type, value, unit = 'g' }: MacroPillProps) {
  const { label, bg, color } = MACRO_CONFIG[type];
  return (
    <Text style={[styles.pill, { backgroundColor: bg, color }]}>
      {label} {value}{unit}
    </Text>
  );
}

const styles = StyleSheet.create({
  pill: {
    fontSize: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
    fontWeight: '500',
    overflow: 'hidden',
  },
});
