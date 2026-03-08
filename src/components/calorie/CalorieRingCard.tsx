import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import RingProgress from './RingProgress';
import { Colors, Radius } from '@/constants/tokens';
import { formatCalories, remainingCalories, excessCalories, calorieProgress } from '@/utils/calorie';

interface CalorieRingCardProps {
  consumed: number;
  target: number;
  protein: number;
  carbs: number;
  fat: number;
  burned?: number;
}

export default function CalorieRingCard({
  consumed,
  target,
  protein,
  carbs,
  fat,
  burned = 0,
}: CalorieRingCardProps) {
  const progress = calorieProgress(consumed, target);
  const remaining = remainingCalories(consumed, target);
  const excess = excessCalories(consumed, target);
  const net = Math.max(0, consumed - burned);

  return (
    <BlurView intensity={80} tint="light" style={styles.blur}>
      <View style={styles.inner}>
        {/* Ring */}
        <View style={styles.ringContainer}>
          <RingProgress size={80} strokeWidth={8} progress={progress} />
          <View style={styles.ringCenter}>
            <Text style={styles.ringCal}>{formatCalories(consumed)}</Text>
            <Text style={styles.ringUnit}>大卡</Text>
          </View>
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.label}>今日热量摄入</Text>
          <View style={styles.stats}>
            <MacroStat value={`${protein}g`} name="蛋白质" color={Colors.morandiGreen} />
            <MacroStat value={`${carbs}g`} name="碳水" color={Colors.morandiApricot} />
            <MacroStat value={`${fat}g`} name="脂肪" color={Colors.morandiRose} />
          </View>
          <SpringBar progress={progress} />
          <Text style={[styles.barText, excess > 0 && styles.barTextExceeded]}>
            {excess > 0
              ? <>已超出 <Text style={{ fontWeight: '700' }}>{formatCalories(excess)} 大卡</Text></>
              : <>还有 <Text style={{ fontWeight: '700' }}>{formatCalories(remaining)} 大卡</Text> 的空间</>
            }
          </Text>
          {burned > 0 && (
            <Text style={styles.burnedText}>
              🏃 消耗 {formatCalories(burned)} · 净摄入 <Text style={{ fontWeight: '700' }}>{formatCalories(net)}</Text>
            </Text>
          )}
        </View>
      </View>
    </BlurView>
  );
}

function MacroStat({ value, name, color }: { value: string; name: string; color: string }) {
  return (
    <View style={styles.macroStat}>
      <Text style={[styles.macroVal, { color }]}>{value}</Text>
      <Text style={styles.macroName}>{name}</Text>
    </View>
  );
}

function SpringBar({ progress }: { progress: number }) {
  const trackW = useSharedValue(0);
  const fillW = useSharedValue(0);

  useEffect(() => {
    if (trackW.value > 0) {
      fillW.value = withSpring(trackW.value * Math.min(progress, 1), {
        damping: 22, stiffness: 55,
      });
    }
  }, [progress]);

  const animStyle = useAnimatedStyle(() => ({ width: fillW.value }));

  return (
    <View
      style={styles.barTrack}
      onLayout={(e) => {
        trackW.value = e.nativeEvent.layout.width;
        fillW.value = withSpring(trackW.value * Math.min(progress, 1), {
          damping: 22, stiffness: 55,
        });
      }}
    >
      <Animated.View style={[styles.barFill, animStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  blur: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    shadowColor: '#3D2B1F',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.10,
    shadowRadius: 32,
    elevation: 6,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  ringContainer: {
    width: 80,
    height: 80,
    position: 'relative',
  },
  ringCenter: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCal: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.textPrimary,
    lineHeight: 18,
  },
  ringUnit: {
    fontSize: 9,
    color: Colors.textLight,
    fontWeight: '500',
  },
  info: { flex: 1 },
  label: { fontSize: 11, color: Colors.textLight, fontWeight: '500', marginBottom: 8 },
  stats: { flexDirection: 'row', gap: 16 },
  macroStat: { alignItems: 'center' },
  macroVal: { fontSize: 16, fontWeight: '700' },
  macroName: { fontSize: 10, color: Colors.textLight, marginTop: 1 },
  barTrack: {
    height: 4,
    backgroundColor: '#EDE8E0',
    borderRadius: 2,
    marginTop: 10,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: Colors.morandiGreen,
    maxWidth: '100%',
  },
  barText: { fontSize: 10, color: Colors.textSecondary, marginTop: 5 },
  barTextExceeded: { color: Colors.morandiRose },
  burnedText: { fontSize: 10, color: Colors.morandiGreen, marginTop: 3 },
});
