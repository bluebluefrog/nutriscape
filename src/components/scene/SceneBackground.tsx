import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { SCENES } from '@/constants/scenes';
import { TimeOfDay } from '@/types/scene';
import SceneElements from './SceneElements';
import { SCENE_HEADER_HEIGHT } from '@/constants/tokens';

interface SceneBackgroundProps {
  timeOfDay: TimeOfDay;
  children?: React.ReactNode;
}

export default function SceneBackground({ timeOfDay, children }: SceneBackgroundProps) {
  const scene = SCENES[timeOfDay];

  return (
    <View style={styles.container}>
      <StatusBar style={scene.statusBarStyle} />
      <LinearGradient
        colors={scene.gradientColors as [string, string, ...string[]]}
        start={scene.gradientStart}
        end={scene.gradientEnd}
        style={StyleSheet.absoluteFill}
      />
      <SceneElements timeOfDay={timeOfDay} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: SCENE_HEADER_HEIGHT,
    overflow: 'hidden',
    position: 'relative',
  },
});
