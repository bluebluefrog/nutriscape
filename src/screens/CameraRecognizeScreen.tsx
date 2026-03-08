/**
 * CameraRecognizeScreen.tsx — AI food recognition via Claude Vision
 *
 * States: idle → capturing → analyzing (skeleton) → results → (select → callback)
 * Rendered as a full-screen Modal from AddFoodScreen.
 * No base64 is persisted to storage at any point.
 */

import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View, Text, Pressable, Modal, StyleSheet, ActivityIndicator,
  ScrollView, Animated, Easing, Alert, Dimensions,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Colors, Radius, Shadow } from '@/constants/tokens';
import { recognizeFoodFromImage, getApiKey, AIFoodItem, AIServiceError } from '@/utils/aiService';
import * as Haptics from 'expo-haptics';

// ─── Types ─────────────────────────────────────────────────────────────────────

type CameraState = 'idle' | 'analyzing' | 'results' | 'error';

export interface AIFoodFormData {
  name: string;
  emoji: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  defaultWeight: string;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  /** Called when user confirms a recognized item — pre-fills CustomFoodForm */
  onSelectItem: (data: AIFoodFormData) => void;
  /** Called when no API key is set */
  onNoApiKey: () => void;
}

const { width: SCREEN_W } = Dimensions.get('window');

// ─── Skeleton pulse animation ──────────────────────────────────────────────────

function SkeletonBar({ width, height = 14, style }: { width: number | string; height?: number; style?: object }) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        { width, height, borderRadius: 6, backgroundColor: Colors.sand, opacity },
        style,
      ]}
    />
  );
}

function AnalyzingSkeleton() {
  return (
    <View style={sk.container}>
      <Text style={sk.label}>🔍 AI 正在识别食物…</Text>
      {[1, 2, 3].map((i) => (
        <View key={i} style={sk.card}>
          <SkeletonBar width={44} height={44} style={{ borderRadius: 12 }} />
          <View style={sk.textBlock}>
            <SkeletonBar width={SCREEN_W * 0.35} height={14} />
            <SkeletonBar width={SCREEN_W * 0.22} height={10} style={{ marginTop: 6 }} />
          </View>
          <SkeletonBar width={48} height={14} />
        </View>
      ))}
    </View>
  );
}

const sk = StyleSheet.create({
  container: { paddingVertical: 24, paddingHorizontal: 24, gap: 12 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary, textAlign: 'center', marginBottom: 8 },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: Colors.white, borderRadius: Radius.md, padding: 16, ...Shadow.cardSm,
  },
  textBlock: { flex: 1, gap: 6 },
});

// ─── Result item card ──────────────────────────────────────────────────────────

function ResultCard({ item, onSelect }: { item: AIFoodItem; onSelect: () => void }) {
  const confidencePct = Math.round(item.confidence * 100);
  const confColor = item.confidence >= 0.8 ? Colors.morandiGreen
    : item.confidence >= 0.6 ? Colors.morandiApricot
    : Colors.morandiRose;

  return (
    <Pressable style={rc.card} onPress={onSelect}>
      <View style={rc.iconWrap}>
        <Text style={rc.emoji}>{item.emoji}</Text>
      </View>
      <View style={rc.info}>
        <Text style={rc.name}>{item.name}</Text>
        <Text style={rc.meta}>
          约 {item.weightG}g · {item.calories} kcal
        </Text>
        <View style={rc.macroRow}>
          <Text style={[rc.macro, { color: Colors.proteinText }]}>蛋白 {item.protein}g</Text>
          <Text style={rc.macroDot}>·</Text>
          <Text style={[rc.macro, { color: Colors.carbsText }]}>碳水 {item.carbs}g</Text>
          <Text style={rc.macroDot}>·</Text>
          <Text style={[rc.macro, { color: Colors.fatText }]}>脂肪 {item.fat}g</Text>
        </View>
      </View>
      <View style={rc.right}>
        <Text style={[rc.confidence, { color: confColor }]}>{confidencePct}%</Text>
        <Text style={rc.confLabel}>把握度</Text>
        <Text style={rc.addIcon}>+</Text>
      </View>
    </Pressable>
  );
}

const rc = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.white, borderRadius: Radius.md,
    padding: 14, marginBottom: 10, ...Shadow.cardSm,
  },
  iconWrap: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: '#FFF8F3', alignItems: 'center', justifyContent: 'center',
  },
  emoji: { fontSize: 26 },
  info: { flex: 1, gap: 3 },
  name: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  meta: { fontSize: 12, color: Colors.textSecondary },
  macroRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  macro: { fontSize: 11, fontWeight: '600' },
  macroDot: { fontSize: 10, color: Colors.textLight },
  right: { alignItems: 'center', gap: 2 },
  confidence: { fontSize: 15, fontWeight: '800' },
  confLabel: { fontSize: 9, color: Colors.textLight },
  addIcon: {
    marginTop: 4, width: 22, height: 22, borderRadius: 11,
    backgroundColor: Colors.morandiApricot,
    textAlign: 'center', lineHeight: 22,
    fontSize: 16, fontWeight: '700', color: Colors.white,
    overflow: 'hidden',
  },
});

// ─── Main component ────────────────────────────────────────────────────────────

export default function CameraRecognizeScreen({ visible, onClose, onSelectItem, onNoApiKey }: Props) {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraState, setCameraState] = useState<CameraState>('idle');
  const [results, setResults] = useState<AIFoodItem[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const cameraRef = useRef<CameraView>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  // Reset state when modal opens
  useEffect(() => {
    if (visible) {
      setCameraState('idle');
      setResults([]);
      setErrorMsg('');
    }
  }, [visible]);

  const handleCapture = useCallback(async () => {
    if (cameraState !== 'idle' || !cameraRef.current) return;

    // Check API key first
    const apiKey = await getApiKey();
    if (!apiKey) {
      onNoApiKey();
      return;
    }

    // Request camera permission if not granted
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert('需要相机权限', '请在系统设置中开启 NutriScape 的相机权限');
        return;
      }
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCameraState('analyzing');

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false, // we compress separately — no raw base64 stored
        skipProcessing: false,
      });

      if (!photo?.uri) throw new Error('未能捕获照片');

      const result = await recognizeFoodFromImage(photo.uri, apiKey);

      if (!isMounted.current) return;

      if (result.items.length === 0) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        setCameraState('error');
        setErrorMsg('未识别到食物，请确保食物清晰可见后重试');
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setResults(result.items);
        setCameraState('results');
      }
    } catch (e) {
      if (!isMounted.current) return;
      setCameraState('error');
      setErrorMsg(e instanceof AIServiceError ? e.message : '识别失败，请重试');
    }
  }, [cameraState, permission, requestPermission, onNoApiKey]);

  const handleSelectItem = (item: AIFoodItem) => {
    const formData: AIFoodFormData = {
      name: item.name,
      emoji: item.emoji,
      calories: String(item.calories),
      protein: String(item.protein),
      carbs: String(item.carbs),
      fat: String(item.fat),
      defaultWeight: String(item.weightG),
    };
    onSelectItem(formData);
    onClose();
  };

  const handleRetry = () => {
    setCameraState('idle');
    setResults([]);
    setErrorMsg('');
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <View style={[styles.root, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.closeBtn} onPress={onClose}>
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
              <Path d="M18 6L6 18M6 6l12 12" stroke={Colors.textPrimary} strokeWidth={2.5} strokeLinecap="round" />
            </Svg>
          </Pressable>
          <Text style={styles.title}>AI 拍照识别</Text>
          <View style={{ width: 36 }} />
        </View>

        {/* Camera viewfinder — always mounted to keep stream alive */}
        <View style={styles.cameraWrap}>
          {permission?.granted ? (
            <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back">
              {/* Crop guide overlay */}
              <View style={styles.cropGuide}>
                <View style={[styles.corner, styles.cornerTL]} />
                <View style={[styles.corner, styles.cornerTR]} />
                <View style={[styles.corner, styles.cornerBL]} />
                <View style={[styles.corner, styles.cornerBR]} />
              </View>
            </CameraView>
          ) : (
            <View style={styles.noPermWrap}>
              <Text style={styles.noPermEmoji}>📷</Text>
              <Text style={styles.noPermText}>需要相机权限</Text>
              <Pressable style={styles.permBtn} onPress={requestPermission}>
                <Text style={styles.permBtnText}>授权相机</Text>
              </Pressable>
            </View>
          )}

          {/* Dimmed overlay during analysis */}
          {cameraState === 'analyzing' && (
            <View style={styles.analyzingOverlay}>
              <ActivityIndicator size="large" color={Colors.white} />
              <Text style={styles.analyzingText}>正在识别…</Text>
            </View>
          )}
        </View>

        {/* Bottom panel — state-driven */}
        <View style={[styles.panel, { paddingBottom: insets.bottom + 16 }]}>
          {cameraState === 'idle' && (
            <View style={styles.idlePanel}>
              <Text style={styles.idleHint}>将食物对准框内，点击拍照</Text>
              <Pressable
                style={[styles.captureBtn, !permission?.granted && styles.captureBtnDisabled]}
                onPress={handleCapture}
                disabled={!permission?.granted}
              >
                <View style={styles.captureBtnInner} />
              </Pressable>
            </View>
          )}

          {cameraState === 'analyzing' && <AnalyzingSkeleton />}

          {cameraState === 'results' && (
            <View style={styles.resultsPanel}>
              <Text style={styles.resultsTitle}>
                识别到 {results.length} 种食物，点击添加到记录
              </Text>
              <ScrollView showsVerticalScrollIndicator={false} style={styles.resultsList}>
                {results.map((item, i) => (
                  <ResultCard key={`${item.name}-${i}`} item={item} onSelect={() => handleSelectItem(item)} />
                ))}
              </ScrollView>
              <Pressable style={styles.retryBtn} onPress={handleRetry}>
                <Text style={styles.retryBtnText}>重新拍照</Text>
              </Pressable>
            </View>
          )}

          {cameraState === 'error' && (
            <View style={styles.errorPanel}>
              <Text style={styles.errorEmoji}>😕</Text>
              <Text style={styles.errorMsg}>{errorMsg}</Text>
              <Pressable style={styles.retryBtn} onPress={handleRetry}>
                <Text style={styles.retryBtnText}>重新拍照</Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const CAMERA_H = 320;
const CORNER_SIZE = 24;
const CORNER_WIDTH = 3;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.textPrimary },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
  },
  closeBtn: {
    width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  title: { fontSize: 17, fontWeight: '700', color: Colors.white },
  cameraWrap: {
    height: CAMERA_H, marginHorizontal: 20, borderRadius: 20, overflow: 'hidden',
    backgroundColor: '#1A1A1A',
  },
  cropGuide: { ...StyleSheet.absoluteFillObject, margin: 24 },
  corner: { position: 'absolute', width: CORNER_SIZE, height: CORNER_SIZE, borderColor: Colors.white },
  cornerTL: { top: 0, left: 0, borderTopWidth: CORNER_WIDTH, borderLeftWidth: CORNER_WIDTH, borderTopLeftRadius: 4 },
  cornerTR: { top: 0, right: 0, borderTopWidth: CORNER_WIDTH, borderRightWidth: CORNER_WIDTH, borderTopRightRadius: 4 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: CORNER_WIDTH, borderLeftWidth: CORNER_WIDTH, borderBottomLeftRadius: 4 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: CORNER_WIDTH, borderRightWidth: CORNER_WIDTH, borderBottomRightRadius: 4 },
  analyzingOverlay: {
    ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center', justifyContent: 'center', gap: 12,
  },
  analyzingText: { color: Colors.white, fontSize: 14, fontWeight: '600' },
  noPermWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  noPermEmoji: { fontSize: 40 },
  noPermText: { fontSize: 14, color: Colors.white },
  permBtn: {
    paddingHorizontal: 20, paddingVertical: 10,
    backgroundColor: Colors.morandiApricot, borderRadius: 20,
  },
  permBtnText: { fontSize: 14, fontWeight: '700', color: Colors.white },
  // Bottom panel
  panel: { flex: 1, backgroundColor: Colors.warmWhite, borderTopLeftRadius: 28, borderTopRightRadius: 28, marginTop: 12 },
  // Idle
  idlePanel: { alignItems: 'center', paddingTop: 24, gap: 16 },
  idleHint: { fontSize: 13, color: Colors.textSecondary },
  captureBtn: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: Colors.morandiApricot,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.addBtn,
  },
  captureBtnDisabled: { backgroundColor: Colors.sand },
  captureBtnInner: {
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: Colors.white, borderWidth: 3, borderColor: Colors.morandiApricot,
  },
  // Results
  resultsPanel: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
  resultsTitle: { fontSize: 13, fontWeight: '700', color: Colors.textSecondary, marginBottom: 12 },
  resultsList: { flex: 1 },
  retryBtn: {
    marginTop: 10, paddingVertical: 12, borderRadius: Radius.md,
    borderWidth: 1.5, borderColor: Colors.morandiApricot, alignItems: 'center',
  },
  retryBtnText: { fontSize: 14, fontWeight: '600', color: Colors.morandiApricot },
  // Error
  errorPanel: { alignItems: 'center', paddingTop: 32, paddingHorizontal: 24, gap: 12 },
  errorEmoji: { fontSize: 40 },
  errorMsg: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },
});
