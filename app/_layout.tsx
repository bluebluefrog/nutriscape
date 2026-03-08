import '../global.css';
import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold } from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { StyleSheet } from 'react-native';
import { useUserStore } from '@/stores/userStore';
import { useFoodStore } from '@/stores/foodStore';
import { useExerciseStore } from '@/stores/exerciseStore';
import { router } from 'expo-router';
import { migrateAsyncStorageToMMKV } from '@/utils/mmkvStorage';
import AuthOverlay from '@/components/ui/AuthOverlay';

// Fix NativeWind dark mode on web
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const _ss = StyleSheet as any;
if (typeof _ss.setFlag === 'function') {
  _ss.setFlag('darkMode', 'class');
}

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  // Run one-time migration from AsyncStorage → MMKV (no-op in Expo Go or after first run)
  useEffect(() => { migrateAsyncStorageToMMKV(); }, []);

  // Wait for both stores to rehydrate before rendering
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (useUserStore.persist.hasHydrated() && useFoodStore.persist.hasHydrated() && useExerciseStore.persist.hasHydrated()) {
      setHydrated(true);
      return;
    }
    const check = () => {
      if (useUserStore.persist.hasHydrated() && useFoodStore.persist.hasHydrated() && useExerciseStore.persist.hasHydrated()) {
        setHydrated(true);
      }
    };
    const unsub1 = useUserStore.persist.onFinishHydration(check);
    const unsub2 = useFoodStore.persist.onFinishHydration(check);
    const unsub3 = useExerciseStore.persist.onFinishHydration(check);
    return () => { unsub1(); unsub2(); unsub3(); };
  }, []);

  useEffect(() => {
    if (fontsLoaded && hydrated) {
      SplashScreen.hideAsync();
      const onboardingDone = useUserStore.getState().profile.onboardingDone;
      if (!onboardingDone) {
        router.replace('/onboarding');
      }
    }
  }, [fontsLoaded, hydrated]);

  if (!fontsLoaded || !hydrated) return null;

  return (
    <SafeAreaProvider>
      <Stack>

        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="onboarding/index"
          options={{ headerShown: false, gestureEnabled: false }}
        />
        <Stack.Screen
          name="add-food/index"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="add-exercise/index"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
            headerShown: false,
          }}
        />
      </Stack>
      {/* Auth overlay — absolute, renders on top of all screens when locked */}
      <AuthOverlay />
    </SafeAreaProvider>
  );
}
