/**
 * BarcodeScannerModal.tsx — EAN/UPC barcode scanning via expo-camera
 *
 * States: idle (viewfinder) → scanning (locked) → fetching (spinner) → done/error
 *
 * On success: calls onProductFound(BarcodeFoodData) which maps to CustomFoodForm.
 * On failure: shows inline error with retry button (does NOT close modal).
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View, Text, Pressable, Modal, StyleSheet, ActivityIndicator,
  Dimensions, Animated, Easing,
} from 'react-native';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { Colors, Radius, Shadow } from '@/constants/tokens';
import { lookupBarcode, BarcodeFoodData, BarcodeServiceError } from '@/utils/barcodeService';
import * as Haptics from 'expo-haptics';

// ─── Constants ─────────────────────────────────────────────────────────────────

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const FRAME_SIZE = Math.min(SCREEN_W * 0.72, 280);
const SUPPORTED_TYPES = ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128'] as const;

// ─── Types ─────────────────────────────────────────────────────────────────────

type ScanState = 'idle' | 'fetching' | 'error';

interface Props {
  visible: boolean;
  onClose: () => void;
  /** Called when product data is ready — pre-fills CustomFoodForm */
  onProductFound: (data: BarcodeFoodData) => void;
}

// ─── Corner Frame SVG ──────────────────────────────────────────────────────────

function ScanFrame({ size }: { size: number }) {
  const c = 28; // corner length
  const s = size;
  const stroke = Colors.morandiApricot;
  const sw = 3;

  return (
    <Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
      {/* Top-left */}
      <Path d={`M ${c} 0 L 0 0 L 0 ${c}`} fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
      {/* Top-right */}
      <Path d={`M ${s - c} 0 L ${s} 0 L ${s} ${c}`} fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
      {/* Bottom-left */}
      <Path d={`M 0 ${s - c} L 0 ${s} L ${c} ${s}`} fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
      {/* Bottom-right */}
      <Path d={`M ${s} ${s - c} L ${s} ${s} L ${s - c} ${s}`} fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
    </Svg>
  );
}

// ─── Scan-line animation ────────────────────────────────────────────────────────

function ScanLine({ size }: { size: number }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [anim]);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, size - 4] });

  return (
    <Animated.View
      style={[
        sl.line,
        { width: size - 16, transform: [{ translateY }] },
      ]}
    />
  );
}

const sl = StyleSheet.create({
  line: {
    height: 2,
    backgroundColor: Colors.morandiApricot,
    opacity: 0.85,
    borderRadius: 1,
    marginHorizontal: 8,
  },
});

// ─── Permission gate ───────────────────────────────────────────────────────────

function PermissionView({ onRequest }: { onRequest: () => void }) {
  return (
    <View style={perm.container}>
      <Text style={perm.icon}>📷</Text>
      <Text style={perm.title}>需要相机权限</Text>
      <Text style={perm.desc}>条码扫描需要访问相机，请点击下方授权</Text>
      <Pressable style={perm.btn} onPress={onRequest}>
        <Text style={perm.btnText}>授权相机</Text>
      </Pressable>
    </View>
  );
}

const perm = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 },
  icon: { fontSize: 48 },
  title: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  desc: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  btn: {
    marginTop: 8, paddingHorizontal: 24, paddingVertical: 12,
    backgroundColor: Colors.morandiApricot, borderRadius: Radius.md,
  },
  btnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});

// ─── Main component ────────────────────────────────────────────────────────────

export default function BarcodeScannerModal({ visible, onClose, onProductFound }: Props) {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [lastBarcode, setLastBarcode] = useState('');
  const isMounted = useRef(true);
  const isProcessing = useRef(false); // debounce: ignore duplicate scan events

  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  // Reset on modal open
  useEffect(() => {
    if (visible) {
      setScanState('idle');
      setErrorMsg('');
      setLastBarcode('');
      isProcessing.current = false;
    }
  }, [visible]);

  const handleBarcode = useCallback(async (result: BarcodeScanningResult) => {
    if (isProcessing.current || scanState !== 'idle') return;
    isProcessing.current = true;

    const code = result.data;
    setLastBarcode(code);
    setScanState('fetching');

    try {
      const data = await lookupBarcode(code);
      if (!isMounted.current) return;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onProductFound(data);
    } catch (err) {
      if (!isMounted.current) return;
      const msg = err instanceof BarcodeServiceError
        ? err.message
        : '查询失败，请重试';
      setErrorMsg(msg);
      setScanState('error');
      isProcessing.current = false;
    }
  }, [scanState, onProductFound]);

  const handleRetry = useCallback(() => {
    setScanState('idle');
    setErrorMsg('');
    setLastBarcode('');
    isProcessing.current = false;
  }, []);

  const renderOverlay = () => {
    if (scanState === 'fetching') {
      return (
        <View style={ov.fetchingBox}>
          <ActivityIndicator size="large" color={Colors.morandiApricot} />
          <Text style={ov.fetchingCode}>{lastBarcode}</Text>
          <Text style={ov.fetchingLabel}>正在查询 OpenFoodFacts…</Text>
        </View>
      );
    }

    if (scanState === 'error') {
      return (
        <View style={ov.errorBox}>
          <Text style={ov.errorIcon}>⚠️</Text>
          <Text style={ov.errorTitle}>未能识别</Text>
          <Text style={ov.errorMsg}>{errorMsg}</Text>
          <Pressable style={ov.retryBtn} onPress={handleRetry}>
            <Text style={ov.retryText}>重新扫描</Text>
          </Pressable>
        </View>
      );
    }

    // idle — show viewfinder + scan line
    return (
      <>
        {/* Dimmed surround */}
        <View style={[ov.dimTop, { height: (SCREEN_H - FRAME_SIZE) / 2 - 20 }]} />
        <View style={ov.dimRow}>
          <View style={[ov.dimSide, { width: (SCREEN_W - FRAME_SIZE) / 2 }]} />
          <View style={ov.frameWrap}>
            <ScanFrame size={FRAME_SIZE} />
            <View style={StyleSheet.absoluteFill}>
              <ScanLine size={FRAME_SIZE} />
            </View>
          </View>
          <View style={[ov.dimSide, { width: (SCREEN_W - FRAME_SIZE) / 2 }]} />
        </View>
        <View style={[ov.dimBottom]} />
        <Text style={ov.hint}>将条码对准框内扫描</Text>
        <Text style={ov.hint2}>支持 EAN-13 · EAN-8 · UPC-A · UPC-E</Text>
      </>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.root}>
        {/* ── Header ── */}
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <Pressable style={styles.closeBtn} onPress={onClose} hitSlop={12}>
            <Svg width={20} height={20} viewBox="0 0 24 24">
              <Path d="M18 6 6 18M6 6l12 12" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />
            </Svg>
          </Pressable>
          <Text style={styles.headerTitle}>扫描条码</Text>
          <View style={{ width: 36 }} />
        </View>

        {/* ── Camera or permission ── */}
        {!permission?.granted ? (
          <View style={styles.cameraArea}>
            <PermissionView onRequest={requestPermission} />
          </View>
        ) : (
          <View style={styles.cameraArea}>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: SUPPORTED_TYPES as unknown as any[] }}
              onBarcodeScanned={scanState === 'idle' ? handleBarcode : undefined}
            />
            {renderOverlay()}
          </View>
        )}

        {/* ── Footer hint ── */}
        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <Text style={styles.footerNote}>数据来源：OpenFoodFacts 开放食品数据库</Text>
          <Text style={styles.footerNote2}>识别后可在下一步中调整数据</Text>
        </View>
      </View>
    </Modal>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#111' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingBottom: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    zIndex: 10,
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#fff' },
  closeBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  cameraArea: { flex: 1, overflow: 'hidden' },
  footer: {
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingTop: 14, paddingHorizontal: 20, alignItems: 'center', gap: 3,
  },
  footerNote: { fontSize: 11, color: 'rgba(255,255,255,0.55)' },
  footerNote2: { fontSize: 11, color: 'rgba(255,255,255,0.4)' },
});

const ov = StyleSheet.create({
  dimTop: { width: SCREEN_W, backgroundColor: 'rgba(0,0,0,0.55)' },
  dimRow: { flexDirection: 'row', height: FRAME_SIZE },
  dimSide: { backgroundColor: 'rgba(0,0,0,0.55)' },
  dimBottom: { flex: 1, width: SCREEN_W, backgroundColor: 'rgba(0,0,0,0.55)' },
  frameWrap: { width: FRAME_SIZE, height: FRAME_SIZE, position: 'relative' },
  hint: {
    position: 'absolute', bottom: SCREEN_H * 0.28,
    alignSelf: 'center', color: 'rgba(255,255,255,0.9)',
    fontSize: 14, fontWeight: '600',
  },
  hint2: {
    position: 'absolute', bottom: SCREEN_H * 0.24,
    alignSelf: 'center', color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
  },
  fetchingBox: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center', justifyContent: 'center', gap: 12,
  },
  fetchingCode: { fontSize: 20, fontWeight: '700', color: Colors.morandiApricot, letterSpacing: 2 },
  fetchingLabel: { fontSize: 13, color: 'rgba(255,255,255,0.75)' },
  errorBox: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.80)',
    alignItems: 'center', justifyContent: 'center', gap: 10, padding: 32,
  },
  errorIcon: { fontSize: 40 },
  errorTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },
  errorMsg: { fontSize: 13, color: 'rgba(255,255,255,0.7)', textAlign: 'center', lineHeight: 19 },
  retryBtn: {
    marginTop: 8, paddingHorizontal: 28, paddingVertical: 12,
    backgroundColor: Colors.morandiApricot, borderRadius: Radius.md,
  },
  retryText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});
