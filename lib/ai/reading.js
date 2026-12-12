'use client';

import { hastRekhaPrashna, palmistryReading } from '@/lib/services/ai';

/**
 * AI palm readings run on the PHP backend (POST /ai/palmistry, /ai/prashna).
 * Falls back to this app's own Next.js routes only when the backend is unreachable or
 * does not offer the endpoint (status 0 / 404), so the feature keeps working during migration.
 */
const FALLBACK = { palm: '/api/palmistry', prashna: '/api/prashna' };
const KEY = { palm: 'report', prashna: 'answer' };

async function viaNext(kind, payload) {
  const res = await fetch(FALLBACK[kind], { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'failed');
  return data[KEY[kind]];
}

/** Resolves to the report (palm) or answer (prashna) object; throws Error with a user-facing message. */
export async function runAiReading(kind, payload) {
  const call = kind === 'palm' ? palmistryReading : hastRekhaPrashna;
  try {
    const res = await call(payload);
    const d = res.data || {};
    const out = d[KEY[kind]] ?? d.reading?.[KEY[kind]] ?? d.result ?? (d.is_palm !== undefined ? d : null);
    if (!out) throw new Error('failed');
    return out;
  } catch (err) {
    if (err?.status === 0 || err?.status === 404) return viaNext(kind, payload);
    throw new Error(err?.message && !/^Request failed/.test(err.message) ? err.message : 'failed');
  }
}

/** Fills defaults so the UI never trips over a missing list / text (server and Next route agree on shape). */
export function normalizeAnswer(a) {
  if (!a) return a;
  return { ...a, signs: Array.isArray(a.signs) ? a.signs : [], timing: a.timing || {}, upay: Array.isArray(a.upay) ? a.upay : [], verdict: a.verdict || 'mixed' };
}

const BI = { en: '', hi: '' };
const LINE_KEYS = ['life', 'head', 'heart', 'fate', 'sun', 'marriage', 'health'];

/** Fills defaults in a palmistry report so the renderer never meets undefined. */
export function normalizeReport(r) {
  if (!r) return r;
  const lines = {};
  for (const k of LINE_KEYS) lines[k] = { seen: false, description: BI, meaning: BI, ...(r.lines?.[k] || {}) };
  const arr = (v) => (Array.isArray(v) ? v : []);
  return {
    ...r,
    summary: r.summary || BI,
    problem: r.problem || BI,
    hand_shape: { type: 'unclear', description: BI, meaning: BI, ...(r.hand_shape || {}) },
    lines,
    mounts: arr(r.mounts),
    special_signs: arr(r.special_signs),
    life_areas: arr(r.life_areas).map((a) => ({ title: BI, text: BI, ...a })),
    strengths: arr(r.strengths),
    cautions: arr(r.cautions),
    remedies: arr(r.remedies),
  };
}
