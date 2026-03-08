import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import MacroPill from './MacroPill';
import { FoodItem } from '@/types/food';
import { Colors, Radius, Shadow } from '@/constants/tokens';

interface FoodCardProps {
  item: FoodItem;
  onPress?: (item: FoodItem) => void;
  onRemove?: (id: string) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function FoodCard({ item, onPress, onRemove }: FoodCardProps) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      style={[styles.card, animStyle]}
      onPressIn={() => { scale.value = withSpring(0.97, { damping: 15 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 15 }); }}
      onPress={() => onPress?.(item)}
    >
      {/* Icon */}
      <View style={[styles.icon, { backgroundColor: item.iconBg }]}>
        <Text style={styles.emoji}>{item.emoji}</Text>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.detail}>{item.weightLabel}</Text>
        <View style={styles.macros}>
          <MacroPill type="protein" value={item.protein} />
          <MacroPill type="carbs" value={item.carbs} />
          <MacroPill type="fat" value={item.fat} />
        </View>
      </View>

      {/* Calories */}
      <View style={styles.calCol}>
        <Text style={styles.calVal}>{item.calories}</Text>
        <Text style={styles.calUnit}>大卡</Text>
      </View>

      {onRemove && (
        <Pressable
          style={styles.removeBtn}
          onPress={() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            onRemove(item.id);
          }}
          hitSlop={8}
        >
          <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
            <Path d="M18 6L6 18M6 6l12 12" stroke={Colors.textLight} strokeWidth={2} strokeLinecap="round" />
          </Svg>
        </Pressable>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    ...Shadow.cardSm,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 24 },
  info: { flex: 1 },
  name: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  detail: { fontSize: 11, color: Colors.textLight, marginTop: 2 },
  macros: { flexDirection: 'row', gap: 6, marginTop: 4, flexWrap: 'wrap' },
  calCol: { alignItems: 'flex-end' },
  calVal: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  calUnit: { fontSize: 10, color: Colors.textLight },
  removeBtn: { padding: 4 },
});
