'use client';

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { useAuth } from '@/lib/auth';
import { asList } from '@/lib/api';
import { getPreferences, updatePreferences } from '@/lib/services/account';

/**
 * Manobal cloud sync is opt-in (account preference `manobal_sync`). Until it is on, every
 * Manobal tool keeps its data only in this browser. The server answers 403 MANOBAL_SYNC_OFF to
 * any /account/manobal/* call while sync is off; tools treat that as "stay local".
 *
 * One shared store per page: the preference is fetched once per signed-in user.
 */
const store = { userId: null, on: false, ready: false, loading: null };
const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn());
const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
let snapshot = { on: false, ready: false };
const getSnapshot = () => snapshot;
const getServerSnapshot = () => ({ on: false, ready: false });
function set(patch) {
  Object.assign(store, patch);
  snapshot = { on: store.on, ready: store.ready };
  emit();
}

const prefOn = (data) => {
  const v = data?.manobalSync ?? data?.preferences?.manobalSync ?? data?.manobal_sync;
  return v === true || v === 1 || v === '1' || v === 'true';
};

function load(userId) {
  if (store.userId === userId && (store.ready || store.loading)) return;
  store.userId = userId;
  store.loading = getPreferences()
    .then((res) => set({ on: prefOn(res.data), ready: true }))
    .catch(() => set({ on: false, ready: true }))
    .finally(() => {
      store.loading = null;
    });
}

export const isSyncOff = (err) => err?.code === 'MANOBAL_SYNC_OFF' || (err?.status === 403 && /manobal/i.test(err?.message || ''));

export default function useManobalSync() {
  const { user, ready: authReady } = useAuth();
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      if (store.userId !== null || snapshot.on) {
        store.userId = null;
        set({ on: false, ready: true });
      } else if (!snapshot.ready) set({ ready: true });
      return;
    }
    load(user.id);
  }, [authReady, user]);

  const on = Boolean(user) && snap.on;

  /** Turn sync on/off in the account. Resolves to the new state. */
  const setSync = useCallback(async (value) => {
    await updatePreferences({ manobalSync: Boolean(value) });
    set({ on: Boolean(value), ready: true });
    return Boolean(value);
  }, []);

  /** Runs a server write when sync is on; a MANOBAL_SYNC_OFF answer switches this page back to local. */
  const push = useCallback(
    (fn) => {
      if (!on) return Promise.resolve(null);
      return fn().catch((err) => {
        if (isSyncOff(err)) set({ on: false });
        return null;
      });
    },
    [on]
  );

  return { on, ready: snap.ready || !user, signedIn: Boolean(user), setSync, push };
}

/**
 * Pulls server data once each time sync becomes on, and hands it to `apply`.
 * `fetcher` returns the API envelope.
 */
export function usePullOnSync(fetcher, apply) {
  const { on } = useManobalSync();
  const applyRef = useRef(apply);
  applyRef.current = apply;
  const fetchRef = useRef(fetcher);
  fetchRef.current = fetcher;

  useEffect(() => {
    if (!on) return;
    let alive = true;
    fetchRef
      .current()
      .then((res) => alive && applyRef.current(res.data))
      .catch((err) => {
        if (isSyncOff(err)) set({ on: false });
      });
    return () => {
      alive = false;
    };
  }, [on]);
}

/** Server list or { date: value } map → { 'YYYY-MM-DD': pick(row) }. */
export function byDate(data, pick = (r) => r) {
  const keys = data && !Array.isArray(data) && typeof data === 'object' ? Object.keys(data) : [];
  if (keys.length && keys.every((k) => /^\d{4}-\d{2}-\d{2}$/.test(k))) {
    // Already a map keyed by date.
    return Object.fromEntries(Object.entries(data).filter(([k]) => /^\d{4}-\d{2}-\d{2}$/.test(k)));
  }
  const out = {};
  for (const r of asList(data)) {
    const d = String(r?.date || '').slice(0, 10);
    if (d) out[d] = pick(r);
  }
  return out;
}

/** "YYYY-MM-DD" n days ago (local time). */
export const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Parses JSON strings the server may return for encrypted fields. */
export const parseMaybe = (v, fallback) => {
  if (typeof v !== 'string') return v ?? fallback;
  try {
    return JSON.parse(v);
  } catch {
    return fallback;
  }
};

/* ---------- chapter progress (shared by the hub and chapter pages) ---------- */
export const PROGRESS_KEY = 'vedicdhaam-manobal-progress';

export function readManobalProgress() {
  try {
    const v = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** Sync on: merges account progress with this device (uploading local-only chapters) and calls onMerged(list). */
export function useManobalProgressSync(onMerged) {
  usePullOnSync(
    () => import('@/lib/services/manobal').then((m) => m.getManobalProgress()),
    (data) => {
      const server = asList(data)
        .map((r) => (typeof r === 'string' ? r : r && r.completed !== false && r.completed !== 0 ? r.slug || r.chapterSlug : null))
        .filter(Boolean);
      const local = readManobalProgress();
      const toUpload = local.filter((s) => !server.includes(s));
      if (toUpload.length) import('@/lib/services/manobal').then((m) => toUpload.forEach((s) => m.markManobalChapter(s, true).catch(() => {})));
      const merged = Array.from(new Set([...server, ...local]));
      try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(merged));
      } catch {}
      onMerged(merged);
    }
  );
}
