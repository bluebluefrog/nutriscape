import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { ringOffset } from '@/utils/calorie';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface RingProgressProps {
  size?: number;
  strokeWidth?: number;
  progress: number; // 0–1
  gradientId?: string;
  strokeColor?: string;
  backgroundColor?: string;
}

export default function RingProgress({
  size = 80,
  strokeWidth = 8,
  progress,
  gradientId = 'ringGrad',
  strokeColor,
  backgroundColor = '#F0EDE8',
}: RingProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const cx = size / 2;
  const cy = size / 2;

  const dashOffset = useSharedValue(circumference);

  useEffect(() => {
    dashOffset.value = withTiming(ringOffset(progress, circumference), {
      duration: 1500,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    });
  }, [progress]);

  const animProps = useAnimatedProps(() => ({
    strokeDashoffset: dashOffset.value,
  }));

  return (
    <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
      <Defs>
        <LinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor="#8BA888" />
          <Stop offset="100%" stopColor="#D4A574" />
        </LinearGradient>
      </Defs>
      {/* Background track */}
      <Circle
        cx={cx}
        cy={cy}
        r={radius}
        fill="none"
        stroke={backgroundColor}
        strokeWidth={strokeWidth}
      />
      {/* Progress arc */}
      <AnimatedCircle
        cx={cx}
        cy={cy}
        r={radius}
        fill="none"
        stroke={strokeColor ?? `url(#${gradientId})`}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        animatedProps={animProps}
      />
    </Svg>
  );
}
