import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import FoodCard from './FoodCard';
import AddFoodButton from './AddFoodButton';
import SectionTitle from '@/components/ui/SectionTitle';
import { MealSection } from '@/types/food';
import { Colors, Radius } from '@/constants/tokens';

interface MealSectionViewProps {
  section: MealSection;
  onAddFood?: () => void;
  onFoodPress?: (id: string) => void;
  onRemoveFood?: (id: string) => void;
}

export default function MealSectionView({ section, onAddFood, onFoodPress, onRemoveFood }: MealSectionViewProps) {
  return (
    <View style={styles.container}>
      <SectionTitle title={section.label} />
      {section.time ? (
        <View style={styles.badge}>
          <View style={styles.dot} />
          <Text style={styles.badgeTime}>{section.time}</Text>
          {section.totalCalories > 0 && (
            <Text style={styles.badgeCal}> · {section.totalCalories} 大卡</Text>
          )}
        </View>
      ) : null}

      <View style={styles.cards}>
        {section.items.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIllustration}>🌾</Text>
            <Text style={styles.emptyTitle}>尚未记录</Text>
            <Text style={styles.emptyHint}>轻触下方添加{section.label}</Text>
          </View>
        ) : (
          section.items.map((item) => (
            <FoodCard
              key={item.id}
              item={item}
              onPress={() => onFoodPress?.(item.id)}
              onRemove={onRemoveFood}
            />
          ))
        )}
      </View>

      <AddFoodButton
        label={`添加${section.label}记录`}
        onPress={onAddFood}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F0E8',
    alignSelf: 'flex-start',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 10,
    gap: 6,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.morandiApricot },
  badgeTime: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  badgeCal: { fontSize: 11, color: Colors.textLight },
  cards: { gap: 10 },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 20,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.sand,
    backgroundColor: 'rgba(250,248,245,0.6)',
    gap: 4,
  },
  emptyIllustration: { fontSize: 28 },
  emptyTitle: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  emptyHint: { fontSize: 11, color: Colors.textLight, letterSpacing: 0.2 },
});
