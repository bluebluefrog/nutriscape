import { TimeOfDay } from '@/types/scene';
import { getTimeOfDay } from '@/constants/scenes';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

/**
 * Returns the LOCAL date key "YYYY-MM-DD" for a given Date.
 * ⚠️ Never use d.toISOString().slice(0,10) — that returns UTC date,
 * which is wrong for UTC+N timezones before midnight UTC.
 */
export function localDateKey(d: Date = new Date()): string {
  return format(d, 'yyyy-MM-dd');
}

export function getCurrentTimeOfDay(): TimeOfDay {
  return getTimeOfDay(new Date().getHours());
}

export function formatTime(isoString: string): string {
  return format(new Date(isoString), 'HH:mm');
}

export function formatDate(isoString: string): string {
  return format(new Date(isoString), 'yyyy年M月d日', { locale: zhCN });
}

export function todayDateLabel(): string {
  return format(new Date(), 'yyyy年M月d日', { locale: zhCN });
}
