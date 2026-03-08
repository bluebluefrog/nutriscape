import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { TimeOfDay } from '@/types/scene';

const { width: SCREEN_W } = Dimensions.get('window');

interface SceneElementsProps {
  timeOfDay: TimeOfDay;
}

export default function SceneElements({ timeOfDay }: SceneElementsProps) {
  const showSun = timeOfDay !== 'night';
  const showMoon = timeOfDay === 'night';
  const sunY = useSharedValue(0);
  const cloud1X = useSharedValue(0);
  const cloud2X = useSharedValue(0);

  useEffect(() => {
    sunY.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    cloud1X.value = withRepeat(
      withSequence(
        withTiming(12, { duration: 4000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 4000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    cloud2X.value = withRepeat(
      withSequence(
        withTiming(-12, { duration: 5000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 5000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
  }, []);

  const sunStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sunY.value }],
  }));
  const cloud1Style = useAnimatedStyle(() => ({
    transform: [{ translateX: cloud1X.value }],
  }));
  const cloud2Style = useAnimatedStyle(() => ({
    transform: [{ translateX: cloud2X.value }],
  }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Sun */}
      {showSun && (
        <Animated.View style={[styles.sun, sunStyle]} />
      )}
      {/* Moon */}
      {showMoon && (
        <Animated.View style={[styles.moon, sunStyle]} />
      )}
      {/* Clouds */}
      {timeOfDay !== 'night' && (
        <>
          <Animated.View style={[styles.cloud, styles.cloud1, cloud1Style]} />
          <Animated.View style={[styles.cloud, styles.cloud2, cloud2Style]} />
        </>
      )}
      {/* Hills */}
      <View style={styles.hillsContainer}>
        <Svg
          width={SCREEN_W + 40}
          height={100}
          style={styles.hills}
        >
          <Path
            d={`M -20 100 Q ${SCREEN_W / 2} 20 ${SCREEN_W + 20} 100 Z`}
            fill="rgba(255,255,255,0.15)"
          />
          <Path
            d={`M 40 100 Q ${SCREEN_W * 0.7} 40 ${SCREEN_W + 40} 100 Z`}
            fill="rgba(255,255,255,0.10)"
          />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sun: {
    position: 'absolute',
    top: 50,
    right: 50,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,240,180,0.85)',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
  },
  moon: {
    position: 'absolute',
    top: 50,
    right: 50,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(200,220,255,0.85)',
    shadowColor: '#aaccff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
  },
  cloud: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderRadius: 50,
  },
  cloud1: { width: 100, height: 36, top: 70, left: 30 },
  cloud2: { width: 70, height: 28, top: 100, left: 100 },
  hillsContainer: {
    position: 'absolute',
    bottom: 0,
    left: -20,
    right: -20,
    height: 100,
  },
  hills: { position: 'absolute', bottom: 0 },
});
