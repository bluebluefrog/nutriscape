/**
 * AuthOverlay.tsx — Biometric / passcode privacy lock
 *
 * State machine:
 *   locked  ──► authenticating ──► unlocked
 *               └── (failure) ──► locked  (with retry button)
 *
 * Mounted unconditionally in _layout.tsx so AppState is always tracked.
 * Renders nothing when isAuthEnabled = false.
 *
 * Re-lock triggers:
 *   1. App goes to background / inactive (AppState change)
 *   2. isAuthEnabled flips true (e.g. user enables the toggle)
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, Pressable, StyleSheet, AppState, AppStateStatus, ActivityIndicator,
} from 'react-native';
import { BlurView } from 'expo-blur';
import * as LocalAuthentication from 'expo-local-authentication';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUserStore } from '@/stores/userStore';
import { Colors, Radius } from '@/constants/tokens';

// ─── Types ─────────────────────────────────────────────────────────────────────

type LockState = 'locked' | 'authenticating' | 'unlocked';

// ─── Helpers ───────────────────────────────────────────────────────────────────

async function getBiometricLabel(): Promise<string> {
  try {
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
    if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      return 'Face ID';
    }
    if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      return 'Touch ID';
    }
  } catch {}
  return '生物识别';
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function AuthOverlay() {
  const isAuthEnabled = useUserStore((s) => s.isAuthEnabled);
  const insets = useSafeAreaInsets();
  const [lockState, setLockState] = useState<LockState>('locked');
  const [errorMsg, setErrorMsg] = useState('');
  const [biometricLabel, setBiometricLabel] = useState('生物识别');
  const isMounted = useRef(true);
  const isAuthenticating = useRef(false);
  // Track previous isAuthEnabled to detect it turning on
  const prevAuthEnabled = useRef(isAuthEnabled);

  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  // Resolve biometric label on mount
  useEffect(() => {
    getBiometricLabel().then((label) => {
      if (isMounted.current) setBiometricLabel(label);
    });
  }, []);

  // ── Core authenticate call ──────────────────────────────────────────────────
  const authenticate = useCallback(async () => {
    if (!isMounted.current || isAuthenticating.current) return;
    isAuthenticating.current = true;
    setLockState('authenticating');
    setErrorMsg('');

    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'NutriScape — 验证身份',
        fallbackLabel: hasHardware && isEnrolled ? '使用密码' : '',
        disableDeviceFallback: false,
        cancelLabel: '取消',
      });

      if (!isMounted.current) return;

      if (result.success) {
        isAuthenticating.current = false;
        setLockState('unlocked');
        setErrorMsg('');
      } else {
        // user cancelled or fallback not available
        const msg = result.error === 'user_cancel'
          ? '已取消验证，轻触解锁重试'
          : '验证失败，请重试';
        isAuthenticating.current = false;
        setErrorMsg(msg);
        setLockState('locked');
      }
    } catch {
      if (!isMounted.current) return;
      isAuthenticating.current = false;
      setErrorMsg('认证服务不可用，请重试');
      setLockState('locked');
    }
  }, []);

  // ── Lock when isAuthEnabled turns on mid-session ────────────────────────────
  useEffect(() => {
    if (isAuthEnabled && !prevAuthEnabled.current) {
      setLockState('locked');
      setErrorMsg('');
    }
    prevAuthEnabled.current = isAuthEnabled;
  }, [isAuthEnabled]);

  // ── Auto-trigger auth when lock state becomes 'locked' and auth is enabled ──
  useEffect(() => {
    if (isAuthEnabled && lockState === 'locked' && errorMsg === '') {
      // Small delay so the overlay renders before the system sheet appears
      const t = setTimeout(() => { authenticate(); }, 300);
      return () => clearTimeout(t);
    }
  }, [isAuthEnabled, lockState, errorMsg, authenticate]);

  // ── Re-lock on background ───────────────────────────────────────────────────
  useEffect(() => {
    if (!isAuthEnabled) return;

    const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
      if (next === 'background' || next === 'inactive') {
        // Skip re-lock while a biometric prompt is already open — iOS sends
        // 'inactive' when the Face ID sheet appears, which would otherwise
        // spawn a second concurrent authenticateAsync() call.
        if (isMounted.current && !isAuthenticating.current) {
          setLockState('locked');
          setErrorMsg('');
        }
      }
    });
    return () => sub.remove();
  }, [isAuthEnabled]);

  // ── Nothing to render when auth is disabled or app is unlocked ─────────────
  if (!isAuthEnabled || lockState === 'unlocked') return null;

  return (
    <BlurView intensity={80} tint="light" style={StyleSheet.absoluteFill}>
      <View style={[styles.container, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 32 }]}>

        {/* App icon placeholder */}
        <View style={styles.iconWrap}>
          <Text style={styles.iconEmoji}>🔒</Text>
        </View>

        <Text style={styles.title}>NutriScape 已锁定</Text>
        <Text style={styles.subtitle}>使用 {biometricLabel} 或密码以继续</Text>

        {lockState === 'authenticating' ? (
          <View style={styles.spinnerWrap}>
            <ActivityIndicator size="large" color={Colors.morandiApricot} />
            <Text style={styles.spinnerLabel}>验证中…</Text>
          </View>
        ) : (
          <>
            {errorMsg !== '' && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            <Pressable style={styles.unlockBtn} onPress={authenticate}>
              <Text style={styles.unlockBtnText}>
                {errorMsg !== '' ? '重试验证' : `使用 ${biometricLabel} 解锁`}
              </Text>
            </Pressable>
          </>
        )}

        <Text style={styles.footer}>NutriScape · 健康数据受保护</Text>
      </View>
    </BlurView>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 40,
  },
  iconWrap: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: '#3D2B1F',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  iconEmoji: { fontSize: 44 },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  spinnerWrap: { alignItems: 'center', gap: 12, marginTop: 8 },
  spinnerLabel: { fontSize: 13, color: Colors.textSecondary },
  errorBox: {
    backgroundColor: 'rgba(196,160,160,0.18)',
    borderRadius: Radius.sm,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  errorText: {
    fontSize: 13,
    color: Colors.morandiRose,
    textAlign: 'center',
    fontWeight: '600',
  },
  unlockBtn: {
    marginTop: 4,
    paddingHorizontal: 32,
    paddingVertical: 14,
    backgroundColor: Colors.morandiApricot,
    borderRadius: Radius.md,
    shadowColor: Colors.morandiApricot,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 4,
  },
  unlockBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
  },
  footer: {
    position: 'absolute',
    bottom: 32,
    fontSize: 11,
    color: Colors.textLight,
  },
});
