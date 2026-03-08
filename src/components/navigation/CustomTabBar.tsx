import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Svg, { Path, Circle } from 'react-native-svg';
import { Colors } from '@/constants/tokens';

const TAB_ICONS: Record<string, (active: boolean) => React.ReactNode> = {
  index: (active) => (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"
        stroke={active ? Colors.morandiApricot : Colors.textLight}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9 22V12h6v10"
        stroke={active ? Colors.morandiApricot : Colors.textLight}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  ),
  dashboard: (active) => (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M18 20V10M12 20V4M6 20v-6"
        stroke={active ? Colors.morandiApricot : Colors.textLight}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  ),
  journal: (active) => (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
        stroke={active ? Colors.morandiApricot : Colors.textLight}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M8 10h8M8 14h5"
        stroke={active ? Colors.morandiApricot : Colors.textLight}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  ),
  profile: (active) => (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Circle
        cx={12}
        cy={8}
        r={4}
        stroke={active ? Colors.morandiApricot : Colors.textLight}
        strokeWidth={2}
      />
      <Path
        d="M4 20c0-4 3.6-7 8-7s8 3 8 7"
        stroke={active ? Colors.morandiApricot : Colors.textLight}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  ),
};

const TAB_LABELS: Record<string, string> = {
  index: '主页',
  dashboard: '数据',
  journal: '日记',
  profile: '我的',
};

export default function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const routes = state.routes;

  // Split routes into left (before add button) and right (after add button)
  const leftRoutes = routes.slice(0, 2);
  const rightRoutes = routes.slice(2);

  const renderTab = (route: typeof routes[number], index: number) => {
    const focused = state.index === state.routes.indexOf(route);
    const name = route.name as string;
    const label = TAB_LABELS[name] ?? name;
    const icon = TAB_ICONS[name]?.(focused) ?? null;

    return (
      <Pressable
        key={route.key}
        style={styles.tabItem}
        onPress={() => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        }}
      >
        <View style={styles.iconWrap}>{icon}</View>
        <Text style={[styles.label, focused && styles.labelActive]}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <BlurView intensity={80} tint="light" style={[styles.container, { paddingBottom: insets.bottom }]}>
      <View style={styles.row}>
        {/* Left tabs */}
        {leftRoutes.map((r) => renderTab(r, state.routes.indexOf(r)))}

        {/* Center raised button */}
        <View style={styles.centerSlot}>
          <Pressable
            style={styles.addCircle}
            onPress={() => router.push('/add-food')}
          >
            <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
              <Path
                d="M12 5v14M5 12h14"
                stroke="#fff"
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            </Svg>
          </Pressable>
          <Text style={styles.addLabel}>记录</Text>
        </View>

        {/* Right tabs */}
        {rightRoutes.map((r) => renderTab(r, state.routes.indexOf(r)))}
      </View>
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.06)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: 10,
    height: 90,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
  },
  iconWrap: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 10, fontWeight: '500', color: Colors.textLight },
  labelActive: { color: Colors.morandiApricot },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    marginTop: -20,
    paddingBottom: 6,
  },
  addCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.morandiApricot,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.white,
    shadowColor: Colors.morandiApricot,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 8,
  },
  addLabel: { fontSize: 10, fontWeight: '500', color: Colors.textLight, marginTop: 4 },
});
