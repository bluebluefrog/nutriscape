/**
 * mmkvStorage.ts — Unified storage adapter for Zustand persist middleware.
 *
 * Strategy:
 *   - Native build (EAS / Development Build): MMKV is available → synchronous,
 *     ~10× faster reads than AsyncStorage, no async overhead at cold start.
 *   - Expo Go: MMKV native module is absent → gracefully falls back to
 *     AsyncStorage so the app continues to work without rebuilding.
 *
 * Usage (in any store):
 *   import { zustandStorage } from '@/utils/mmkvStorage';
 *   persist(..., { storage: zustandStorage })
 *
 * For direct key/value access (e.g. API keys):
 *   import { kvGet, kvSet, kvDelete } from '@/utils/mmkvStorage';
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StateStorage } from 'zustand/middleware';

// ─── MMKV availability check ────────────────────────────────────────────────

let mmkv: import('react-native-mmkv').MMKV | null = null;

try {
  // Dynamic require so Metro can tree-shake on platforms where MMKV is absent.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { MMKV } = require('react-native-mmkv') as typeof import('react-native-mmkv');
  mmkv = new MMKV({ id: 'nutriscape' });
  console.log('[storage] MMKV initialised — synchronous reads active');
} catch {
  console.log('[storage] MMKV unavailable (Expo Go) — falling back to AsyncStorage');
}

// ─── Direct KV helpers (for non-Zustand usage, e.g. API key) ─────────────────

export function kvGet(key: string): string | null {
  if (mmkv) {
    return mmkv.getString(key) ?? null;
  }
  // AsyncStorage is async; callers in Expo Go path must await separately.
  // Returning null synchronously here is intentional — callers should use
  // kvGetAsync for guaranteed correctness in Expo Go.
  return null;
}

export async function kvGetAsync(key: string): Promise<string | null> {
  if (mmkv) {
    return mmkv.getString(key) ?? null;
  }
  return AsyncStorage.getItem(key);
}

export function kvSet(key: string, value: string): void {
  if (mmkv) {
    mmkv.set(key, value);
    return;
  }
  // Fire-and-forget; Expo Go path — AsyncStorage is best-effort here.
  AsyncStorage.setItem(key, value).catch(console.error);
}

export function kvDelete(key: string): void {
  if (mmkv) {
    mmkv.remove(key);
    return;
  }
  AsyncStorage.removeItem(key).catch(console.error);
}

// ─── Zustand StateStorage adapter ────────────────────────────────────────────

/**
 * Drop-in replacement for `createJSONStorage(() => AsyncStorage)`.
 *
 * When MMKV is available:
 *   getItem / setItem / removeItem are all synchronous,
 *   which eliminates the async waterfall that causes jank on cold start.
 *
 * When MMKV is absent (Expo Go):
 *   operations delegate to AsyncStorage, preserving identical behaviour
 *   to the original stores.
 */
export const zustandStorage: StateStorage = {
  getItem(key: string): string | null | Promise<string | null> {
    if (mmkv) {
      return mmkv.getString(key) ?? null;
    }
    return AsyncStorage.getItem(key);
  },

  setItem(key: string, value: string): void | Promise<void> {
    if (mmkv) {
      mmkv.set(key, value);
      return;
    }
    return AsyncStorage.setItem(key, value);
  },

  removeItem(key: string): void | Promise<void> {
    if (mmkv) {
      mmkv.remove(key);
      return;
    }
    return AsyncStorage.removeItem(key);
  },
};

// ─── One-time AsyncStorage → MMKV migration ──────────────────────────────────

const MIGRATION_FLAG = 'nutriscape_mmkv_migrated_v1';

const STORE_KEYS = [
  'nutriscape_food',
  'nutriscape_user',
  'nutriscape_nutrition',
  'nutriscape_exercise',
  'nutriscape_meal_sets',
];

/**
 * Run once per install after upgrading to MMKV.
 * Reads each AsyncStorage key; if data exists and MMKV doesn't already have
 * it, writes it to MMKV and removes the AsyncStorage entry.
 *
 * Call this early in _layout.tsx (or app root), before any store hydration.
 */
export async function migrateAsyncStorageToMMKV(): Promise<void> {
  if (!mmkv) return; // Expo Go — nothing to do

  const alreadyMigrated = mmkv.getString(MIGRATION_FLAG);
  if (alreadyMigrated) return;

  console.log('[storage] Running one-time AsyncStorage → MMKV migration…');

  for (const key of STORE_KEYS) {
    try {
      const value = await AsyncStorage.getItem(key);
      if (value !== null) {
        if (!mmkv.contains(key)) {
          mmkv.set(key, value);
          // Verify the write landed before removing the AsyncStorage backup.
          // If MMKV silently swallowed the write, keep AsyncStorage intact.
          if (!mmkv.contains(key)) {
            console.warn(`[storage] MMKV write verification failed for ${key} — skipping removal`);
            continue;
          }
          console.log(`[storage] Migrated ${key}`);
        }
        await AsyncStorage.removeItem(key);
      }
    } catch (err) {
      console.warn(`[storage] Migration failed for ${key}:`, err);
    }
  }

  mmkv.set(MIGRATION_FLAG, 'true');
  console.log('[storage] Migration complete');
}
