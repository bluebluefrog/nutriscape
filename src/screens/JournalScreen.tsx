import React, { useMemo, useRef, useState, useEffect } from 'react';
import { ScrollView, View, Text, StyleSheet, Pressable, InteractionManager, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ViewShot, { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { Colors, Radius, Shadow, TAB_BAR_HEIGHT } from '@/constants/tokens';
import { todayDateLabel, localDateKey } from '@/utils/time';
import { useFoodStore } from '@/stores/foodStore';
import { useNutritionStore } from '@/stores/nutritionStore';
import { useUserStore } from '@/stores/userStore';
import { getMonthCalendar, getRecentDays } from '@/utils/history';

const WEEK_DAYS = ['日', '一', '二', '三', '四', '五', '六'];

const MOOD_OPTIONS = [
  { emoji: '😊', label: '开心' },
  { emoji: '💪', label: '充实' },
  { emoji: '😐', label: '一般' },
  { emoji: '😴', label: '疲惫' },
  { emoji: '😰', label: '压力' },
  { emoji: '🤒', label: '不适' },
];

function intensityColor(v: number): string {
  if (v > 0.8) return Colors.morandiGreen;
  if (v > 0.5) return Colors.morandiSage;
  if (v > 0) return '#C8DFC6';
  return '#F0EDE8';
}

function formatDateKey(dateKey: string): string {
  const d = new Date(dateKey + 'T00:00:00');
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

export default function JournalScreen() {
  const insets = useSafeAreaInsets();
  const { history } = useFoodStore();
  const { targets } = useNutritionStore();
  const { profile, moodLog, setMood } = useUserStore();

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const { days, firstDayOfWeek } = useMemo(
    () => getMonthCalendar(history, year, month, targets.calories),
    [history, year, month, targets.calories]
  );

  const recentDays = useMemo(() => getRecentDays(history, 3), [history]);

  // Week summary: days with food logged in the last 7 days
  const weekStats = useMemo(() => {
    let daysLogged = 0;
    let totalCal = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = localDateKey(d);
      const foods = history[key] ?? [];
      if (foods.length > 0) {
        daysLogged++;
        totalCal += foods.reduce((s, f) => s + f.calories, 0);
      }
    }
    const avgCal = daysLogged > 0 ? Math.round(totalCal / daysLogged) : 0;
    return { daysLogged, avgCal };
  }, [history]);

  const monthLabel = `${year}年${month}月`;
  const todayKey = localDateKey();
  const todayMood = moodLog[todayKey];

  const shareRef = useRef<ViewShot>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [shareRatio, setShareRatio] = useState<'1:1' | '9:16'>('1:1');
  const isMounted = useRef(true);
  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  // Compute export canvas dimensions based on chosen ratio
  const SHOT_W = Math.round(Dimensions.get('window').width - 48); // card width minus margins
  const SHOT_H = shareRatio === '1:1' ? SHOT_W : Math.round(SHOT_W * 16 / 9);

  const handleShare = () => {
    if (isSharing) return;
    setIsSharing(true);
    InteractionManager.runAfterInteractions(async () => {
      try {
        const uri = await captureRef(shareRef, {
          format: 'png',
          quality: 0.95,
          width: SHOT_W,
          height: SHOT_H,
        });
        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: '分享我的饮食周报' });
        }
      } catch (_) {
        // Silently fail — sharing is a best-effort feature
      } finally {
        // Guard: don't setState if component already unmounted
        if (isMounted.current) setIsSharing(false);
      }
    });
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 16, paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 20 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.headerTitle}>饮食日记</Text>
      <Text style={styles.headerSub}>{todayDateLabel()}</Text>

      {/* Today's mood card */}
      <View style={styles.card}>
        <View style={styles.moodHeader}>
          <Text style={styles.cardTitle}>今日心情</Text>
          {todayMood && (
            <Text style={styles.moodSelected}>{todayMood}</Text>
          )}
        </View>
        <View style={styles.moodRow}>
          {MOOD_OPTIONS.map((m) => (
            <Pressable
              key={m.emoji}
              style={[styles.moodBtn, todayMood === m.emoji && styles.moodBtnActive]}
              onPress={() => setMood(todayKey, todayMood === m.emoji ? '' : m.emoji)}
            >
              <Text style={styles.moodEmoji}>{m.emoji}</Text>
              <Text style={[styles.moodLabel, todayMood === m.emoji && styles.moodLabelActive]}>
                {m.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Calendar card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{monthLabel}</Text>
        <View style={styles.weekRow}>
          {WEEK_DAYS.map((d) => (
            <Text key={d} style={styles.weekLabel}>{d}</Text>
          ))}
        </View>
        <View style={styles.calGrid}>
          {/* Padding for first day of month */}
          {Array.from({ length: firstDayOfWeek }).map((_, i) => (
            <View key={`pad-${i}`} style={styles.calDay} />
          ))}
          {days.map((d) => (
            <View
              key={d.day}
              style={[
                styles.calDay,
                d.hasData && { backgroundColor: intensityColor(d.intensity) },
                d.isToday && styles.calDayToday,
              ]}
            >
              <Text
                style={[
                  styles.calDayText,
                  d.hasData && !d.isToday && { color: Colors.white },
                  d.isToday && { color: Colors.morandiApricot },
                  !d.hasData && { color: '#DDD' },
                ]}
              >
                {d.day}
              </Text>
            </View>
          ))}
        </View>
        <Text style={styles.calHint}>颜色深浅表示当日热量完成度</Text>
      </View>

      {/* Weekly summary card — wrapped in ViewShot for share export */}
      {/* Ratio picker — outside ViewShot so it is NOT captured */}
      <View style={styles.ratioPicker}>
        {(['1:1', '9:16'] as const).map((r) => (
          <Pressable
            key={r}
            style={[styles.ratioBtn, shareRatio === r && styles.ratioBtnActive]}
            onPress={() => setShareRatio(r)}
          >
            <Text style={[styles.ratioBtnText, shareRatio === r && styles.ratioBtnTextActive]}>{r}</Text>
          </Pressable>
        ))}
        <Text style={styles.ratioHint}>导出比例</Text>
      </View>

      <ViewShot ref={shareRef} options={{ format: 'png', quality: 0.95 }}>
        {/* Fixed-size canvas enforces the chosen export ratio */}
        <View style={[styles.shotCanvas, { width: SHOT_W, height: SHOT_H }]}>
          <View style={[styles.card, styles.shareCard, { marginBottom: 0 }]}>
            <View style={styles.shareCardHeader}>
              <Text style={styles.cardTitle}>本周总结</Text>
              <Pressable
                style={[styles.shareBtn, isSharing && styles.shareBtnDisabled]}
                onPress={handleShare}
              >
                <Text style={styles.shareBtnText}>{isSharing ? '导出中…' : '📤 分享'}</Text>
              </Pressable>
            </View>
        {weekStats.daysLogged > 0 ? (
          <>
            <Text style={styles.summaryText}>
              本周你坚持记录了{' '}
              <Text style={styles.highlight}>{weekStats.daysLogged}天</Text>，平均每日摄入{' '}
              <Text style={styles.highlight}>{weekStats.avgCal.toLocaleString()} 大卡</Text>。
            </Text>
            <View style={styles.tagRow}>
              {profile.streakDays >= 1 && (
                <TagBadge label={`🔥 连续${profile.streakDays}天`} />
              )}
              {weekStats.daysLogged >= 5 && <TagBadge label="📅 本周优秀" />}
              {weekStats.avgCal <= targets.calories && weekStats.daysLogged > 0 && (
                <TagBadge label="🎯 热量达标" />
              )}
            </View>
          </>
        ) : (
          <Text style={styles.summaryText}>本周暂无记录，今天开始记录饮食吧！</Text>
        )}
          </View>
        </View>
      </ViewShot>

      {/* Recent journal entries */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>最近记录</Text>
        {recentDays.length === 0 ? (
          <Text style={styles.emptyText}>暂无历史记录</Text>
        ) : (
          recentDays.map((entry) => {
            const dayMood = moodLog[entry.dateKey];
            return (
              <View key={entry.dateKey} style={styles.journalEntry}>
                <View style={styles.journalMeta}>
                  <Text style={styles.journalDate}>{formatDateKey(entry.dateKey)}</Text>
                  {dayMood ? (
                    <Text style={styles.journalMoodEmoji}>{dayMood}</Text>
                  ) : null}
                  <Text style={styles.journalCal}>{entry.calories.toLocaleString()} 大卡</Text>
                </View>
                <Text style={styles.journalNote}>
                  共记录 {entry.items.length} 条，
                  {entry.calories <= targets.calories ? '热量控制良好' : '热量超出目标'}
                </Text>
                {/* Compact mood picker for past days without mood */}
                {!dayMood && entry.dateKey !== todayKey && (
                  <View style={styles.journalMoodRow}>
                    <Text style={styles.journalMoodHint}>补记心情：</Text>
                    {MOOD_OPTIONS.map((m) => (
                      <Pressable
                        key={m.emoji}
                        hitSlop={4}
                        onPress={() => setMood(entry.dateKey, m.emoji)}
                      >
                        <Text style={styles.journalMoodOption}>{m.emoji}</Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

function TagBadge({ label }: { label: string }) {
  return (
    <View style={styles.tag}>
      <Text style={styles.tagText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.warmWhite },
  content: { paddingHorizontal: 20 },
  headerTitle: { fontSize: 26, fontWeight: '800', color: Colors.textPrimary, marginBottom: 4 },
  headerSub: { fontSize: 12, color: Colors.textLight, marginBottom: 20 },
  card: {
    backgroundColor: Colors.white, borderRadius: Radius.lg, padding: 20,
    marginBottom: 16, ...Shadow.card,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary, marginBottom: 14 },
  // Mood
  moodHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  moodSelected: { fontSize: 28 },
  moodRow: { flexDirection: 'row', justifyContent: 'space-between' },
  moodBtn: {
    alignItems: 'center', gap: 4, paddingVertical: 8, paddingHorizontal: 6,
    borderRadius: Radius.sm, borderWidth: 1.5, borderColor: 'transparent',
  },
  moodBtnActive: { borderColor: Colors.morandiApricot, backgroundColor: '#FFF8F3' },
  moodEmoji: { fontSize: 24 },
  moodLabel: { fontSize: 10, color: Colors.textLight, fontWeight: '500' },
  moodLabelActive: { color: Colors.morandiApricot, fontWeight: '700' },
  // Calendar
  weekRow: { flexDirection: 'row', marginBottom: 6 },
  weekLabel: { flex: 1, textAlign: 'center', fontSize: 10, fontWeight: '600', color: Colors.textLight, paddingVertical: 4 },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  calDay: {
    width: '12%', aspectRatio: 1, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#F0EDE8',
  },
  calDayToday: { borderWidth: 2, borderColor: Colors.morandiApricot, backgroundColor: 'transparent' },
  calDayText: { fontSize: 11, fontWeight: '600' },
  calHint: { fontSize: 10, color: Colors.textLight, marginTop: 12, textAlign: 'center' },
  // Share card
  shareCard: { marginBottom: 16 },
  shareCardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  shareBtn: {
    paddingHorizontal: 12, paddingVertical: 5,
    backgroundColor: Colors.cream, borderRadius: 16,
  },
  shareBtnDisabled: { opacity: 0.5 },
  shareBtnText: { fontSize: 12, fontWeight: '600', color: Colors.morandiApricot },
  // Ratio picker (outside ViewShot — not captured)
  ratioPicker: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  ratioBtn: {
    paddingHorizontal: 12, paddingVertical: 5,
    backgroundColor: Colors.white, borderRadius: 16,
    borderWidth: 1.5, borderColor: Colors.sand,
  },
  ratioBtnActive: { borderColor: Colors.morandiApricot, backgroundColor: '#FFF8F3' },
  ratioBtnText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  ratioBtnTextActive: { color: Colors.morandiApricot },
  ratioHint: { fontSize: 11, color: Colors.textLight },
  // ViewShot fixed canvas
  shotCanvas: {
    backgroundColor: Colors.warmWhite,
    justifyContent: 'center', overflow: 'hidden',
    borderRadius: Radius.md,
  },
  // Summary
  summaryText: { fontSize: 14, color: Colors.textSecondary, lineHeight: 22 },
  highlight: { color: Colors.morandiApricot, fontWeight: '700' },
  tagRow: { flexDirection: 'row', gap: 8, marginTop: 14, flexWrap: 'wrap' },
  tag: { backgroundColor: Colors.cream, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  tagText: { fontSize: 12, color: Colors.textSecondary, fontWeight: '500' },
  // Journal entries
  journalEntry: { paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#F0EDE8' },
  journalMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  journalDate: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  journalMoodEmoji: { fontSize: 16 },
  journalCal: { flex: 1, textAlign: 'right', fontSize: 12, color: Colors.textSecondary, fontWeight: '600' },
  journalNote: { fontSize: 13, color: Colors.textSecondary, lineHeight: 20 },
  journalMoodRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  journalMoodHint: { fontSize: 11, color: Colors.textLight },
  journalMoodOption: { fontSize: 20 },
  emptyText: { fontSize: 13, color: Colors.textLight, textAlign: 'center', paddingVertical: 12 },
});
