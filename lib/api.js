'use client';

/**
 * Thin client for the VedicDhaam PHP backend (contract: vedic-dhaam-api.postman_collection.json).
 *
 * - Base URL: NEXT_PUBLIC_API_URL (e.g. https://api.vedicdhaam.com/api/v1, local: http://localhost/vedic-dhaam-api/v1)
 * - Access token: kept in memory, sent as `Authorization: Bearer …`.
 * - Refresh token: returned in the JSON body (access_token / refresh_token), kept in localStorage and
 *   exchanged at POST /auth/refresh-token { refresh_token } when the access token expires.
 * - Requests are sent in snake_case (as the collection does); responses are converted to camelCase
 *   for the UI, except the values of keys listed in PRESERVE (free-form maps, AI reports, settings).
 */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost/vedic-dhaam-api/v1').replace(/\/$/, '');

const REFRESH_KEY = 'vedicdhaam-refresh-token';

let accessToken = null;
let refreshing = null;
const listeners = new Set();

export const getAccessToken = () => accessToken;

export function getRefreshToken() {
  try {
    return localStorage.getItem(REFRESH_KEY);
  } catch {
    return null;
  }
}

function storeRefreshToken(token) {
  try {
    if (token) localStorage.setItem(REFRESH_KEY, token);
    else localStorage.removeItem(REFRESH_KEY);
  } catch {}
}

export function setAccessToken(token) {
  accessToken = token || null;
  listeners.forEach((fn) => fn(accessToken));
}

/** Saves both tokens from any auth response (login, OTP verify, social, refresh). Pass null to clear. */
export function setSession(data) {
  if (!data) {
    storeRefreshToken(null);
    setAccessToken(null);
    return;
  }
  const { accessToken: at, refreshToken: rt } = extractTokens(data);
  if (rt) storeRefreshToken(rt);
  if (at !== undefined) setAccessToken(at);
}

/** Notified when the session token changes (sign-in, refresh, sign-out). */
export function onTokenChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Pulls tokens from either a camelCased or raw auth payload, nested under `tokens` or not. */
export function extractTokens(data = {}) {
  const src = data.tokens || data;
  return {
    accessToken: src.accessToken ?? src.access_token ?? src.token,
    refreshToken: src.refreshToken ?? src.refresh_token,
  };
}

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.message || body?.error || `Request failed (${status})`);
    this.status = status;
    this.code = body?.code || body?.error_code || (status === 401 ? 'UNAUTHORIZED' : status === 403 ? 'FORBIDDEN' : status === 404 ? 'NOT_FOUND' : status === 409 ? 'CONFLICT' : status === 422 ? 'VALIDATION_ERROR' : status === 429 ? 'TOO_MANY_REQUESTS' : undefined);
    this.details = body?.details ?? body?.errors;
  }
}

/* ---------------- key conversion ---------------- */

// Values under these keys are passed through untouched (user-defined keys or snake_case by design).
const PRESERVE = new Set(['report', 'answer', 'result', 'inputs', 'checked', 'answers', 'settings', 'raw', 'payload', 'before', 'after', 'meta_data']);

const camelKey = (k) => (/^[a-z][a-z0-9]*(_[a-z0-9]+)+$/.test(k) ? k.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase()) : k);
const snakeKey = (k) => (/^[a-z][a-z0-9]*([A-Z][a-z0-9]*)+$/.test(k) ? k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`) : k);

function convert(value, fn) {
  if (Array.isArray(value)) return value.map((v) => convert(v, fn));
  if (!value || typeof value !== 'object' || value instanceof Date) return value;
  if (typeof FormData !== 'undefined' && value instanceof FormData) return value;
  if (typeof Blob !== 'undefined' && value instanceof Blob) return value;
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    const key = fn(k);
    out[key] = PRESERVE.has(k) || PRESERVE.has(key) ? v : convert(v, fn);
  }
  return out;
}

export const toCamel = (v) => convert(v, camelKey);
export const toSnake = (v) => convert(v, snakeKey);

/** Builds "?a=1&b=2", skipping undefined / null / '' values. */
export function qs(params) {
  if (!params) return '';
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    sp.set(snakeKey(k), String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

/* ---------------- transport ---------------- */

/**
 * @param {string} path  e.g. '/auth/profile'
 * @param {{ method?: string, body?: any, query?: object, auth?: boolean, signal?: AbortSignal,
 *           headers?: object, raw?: boolean, snake?: boolean, camel?: boolean, token?: string }} opts
 *   raw:   resolve to the Response body as text (CSV exports) instead of JSON
 *   snake: convert body keys camel → snake (default true)
 *   camel: convert response keys snake → camel (default true)
 *   token: use this bearer token instead of the session one
 */
async function send(path, { method = 'GET', body, query, auth = true, signal, headers: extra, raw = false, snake = true, camel = true, token } = {}) {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const headers = { Accept: raw ? 'text/csv, application/json' : 'application/json', ...extra };
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  const bearer = token || (auth ? accessToken : null);
  if (bearer) headers.Authorization = `Bearer ${bearer}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}${qs(query)}`, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(snake ? toSnake(body) : body),
      signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new ApiError(0, { message: 'Could not reach the server. Check your connection and try again.', code: 'NETWORK_ERROR' });
  }

  if (raw && res.ok && !/json/i.test(res.headers.get('content-type') || '')) return res.text();

  const json = res.status === 204 ? null : await res.json().catch(() => null);
  // The PHP backend's envelope is { status: true|false, message, data }; older code used { success }.
  if (!res.ok || json?.success === false || json?.status === false) {
    const err = new ApiError(res.ok ? 400 : res.status, json ? toCamel(json) : null);
    if (err.status === 401 && !json?.code && /expire/i.test(json?.message || '')) err.code = 'TOKEN_EXPIRED';
    throw err;
  }
  if (json === null) return { success: true, data: null };
  const out = camel ? toCamel(json) : json;
  // Normalise to the { success, message, data, meta } envelope even if the server sent a bare object.
  if (out && typeof out === 'object' && !Array.isArray(out) && 'data' in out) return { success: true, ...out };
  return { success: true, data: out };
}

/** Exchanges the stored refresh token for a new access token. Concurrent callers share one request. */
export function refreshSession() {
  refreshing ??= (async () => {
    const refreshToken = getRefreshToken();
    if (!refreshToken) throw new ApiError(401, { message: 'Not signed in', code: 'UNAUTHORIZED' });
    const res = await send('/auth/refresh-token', { method: 'POST', body: { refresh_token: refreshToken }, auth: false });
    const data = res.data || {};
    const { accessToken: at } = extractTokens(data);
    if (!at) throw new ApiError(401, { message: 'Session expired', code: 'UNAUTHORIZED' });
    setSession(data);
    return data;
  })()
    .catch((err) => {
      // Only forget the session when the server rejected it, not on a network blip.
      if (err.status !== 0) setSession(null);
      else setAccessToken(null);
      throw err;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/**
 * JSON (or FormData, for uploads) request. On a 401 with a stored refresh token it refreshes once and retries.
 * Resolves to the { success, message, data, meta } envelope (camelCased); throws ApiError (status 0 = network failure).
 */
export async function api(path, opts = {}) {
  try {
    return await send(path, opts);
  } catch (err) {
    const canRefresh = err.status === 401 && opts.auth !== false && !opts.token && getRefreshToken() && ['TOKEN_EXPIRED', 'UNAUTHORIZED', 'TOKEN_INVALID', undefined].includes(err.code);
    if (canRefresh) {
      await refreshSession();
      return send(path, opts);
    }
    throw err;
  }
}

/** Returns `data` as a list, whatever wrapper the server used ({items}, {rows}, {data}…). */
export function asList(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  for (const k of ['items', 'rows', 'list', 'results', 'records', 'data']) if (Array.isArray(data[k])) return data[k];
  const firstArray = Object.values(data).find(Array.isArray);
  return firstArray || [];
}
