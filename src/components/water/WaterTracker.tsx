import React, { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Svg, { Rect, ClipPath, Defs } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Colors, Radius } from '@/constants/tokens';

interface WaterTrackerProps {
  currentMl: number;
  targetMl: number;
  onAdd: (ml: number) => void;
  onReduce?: (ml: number) => void;
}

export default function WaterTracker({ currentMl, targetMl, onAdd, onReduce }: WaterTrackerProps) {
  const progress = Math.min(1, currentMl / targetMl);
  const fillHeight = useSharedValue(0);

  useEffect(() => {
    fillHeight.value = withTiming(progress, {
      duration: 1500,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    });
  }, [progress]);

  const GLASS_W = 44;
  const GLASS_H = 56;

  return (
    <View style={styles.card}>
      {/* Glass SVG */}
      <View style={styles.glassWrapper}>
        <View style={styles.glass}>
          <Animated.View
            style={[
              styles.fill,
              useAnimatedStyle(() => ({ height: `${fillHeight.value * 100}%` as any })),
            ]}
          />
        </View>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.title}>今日饮水</Text>
        <Text style={styles.amount}>
          {currentMl.toLocaleString('zh-CN')}{' '}
          <Text style={styles.unit}>ml</Text>
        </Text>
        <View style={styles.barTrack}>
          <View style={[styles.barFill, { width: `${Math.round(progress * 100)}%` }]} />
        </View>
        <Text style={styles.hint}>
          目标 {targetMl.toLocaleString('zh-CN')}ml · 已完成 {Math.round(progress * 100)}%
        </Text>
      </View>

      {/* Buttons */}
      <View style={styles.btnCol}>
        <Pressable style={styles.addBtn} onPress={() => onAdd(200)}>
          <Text style={styles.addBtnText}>+ 一杯</Text>
        </Pressable>
        {onReduce && currentMl > 0 && (
          <Pressable style={[styles.addBtn, styles.reduceBtn]} onPress={() => onReduce(200)}>
            <Text style={[styles.addBtnText, styles.reduceBtnText]}>- 一杯</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#EFF6FF',
    borderRadius: Radius.md,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  glassWrapper: { flexShrink: 0 },
  glass: {
    width: 44,
    height: 56,
    borderWidth: 2.5,
    borderColor: 'rgba(122,155,181,0.5)',
    borderTopWidth: 0,
    borderRadius: 4,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  fill: {
    backgroundColor: 'rgba(122,155,181,0.55)',
    width: '100%',
  },
  info: { flex: 1 },
  title: { fontSize: 13, fontWeight: '600', color: Colors.morandiBlue },
  amount: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, marginVertical: 2 },
  unit: { fontSize: 13, fontWeight: '500', color: Colors.textLight },
  barTrack: {
    height: 4,
    backgroundColor: 'rgba(122,155,181,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: Colors.morandiBlue,
    borderRadius: 2,
    maxWidth: '100%',
  },
  hint: { fontSize: 10, color: Colors.textLight, marginTop: 4 },
  btnCol: { gap: 6 },
  addBtn: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    shadowColor: 'rgba(122,155,181,0.2)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
    alignItems: 'center',
  },
  addBtnText: { fontSize: 13, fontWeight: '600', color: Colors.morandiBlue },
  reduceBtn: { backgroundColor: '#F5F0E8' },
  reduceBtnText: { color: Colors.textLight },
});
