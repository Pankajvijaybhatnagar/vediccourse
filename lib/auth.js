'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import SignInModal from '@/components/SignInModal';
import { getRefreshToken, refreshSession, setSession } from './api';
import { getProviders, getProfile, logout } from './services/auth';
import { updatePreferences } from './services/account';
import { importLocal } from './services/userData';
import { useLang } from './i18n';

/**
 * Auth contract used across the app:
 *   const { user, ready, openSignIn, closeSignIn, signOut, completeSignIn, refreshUser, setUser, providers } = useAuth();
 *   - ready:      false until the session has been restored from the stored refresh token
 *   - openSignIn({ onSuccess, mode }): opens the global sign-in modal; onSuccess(user) runs after sign-in
 *   - providers:  GET /auth/providers (which sign-in methods are enabled), null while loading
 *
 * Session (PHP backend): sign-in responses carry access_token + refresh_token. The refresh token is kept
 * in localStorage and exchanged at POST /auth/refresh-token on page load and whenever the access token expires.
 */
const AuthContext = createContext({
  user: null,
  ready: false,
  providers: null,
  openSignIn: () => {},
  closeSignIn: () => {},
  signOut: async () => {},
  completeSignIn: async () => null,
  refreshUser: async () => null,
  setUser: () => {},
});

// Sensible fallback if /auth/providers can't be reached: offer phone OTP and email only.
const FALLBACK_PROVIDERS = {
  registration: true,
  phoneOtp: { enabled: true, defaultChannel: 'sms', channels: ['sms'], allowChoice: false, length: 6, countryCode: '91' },
  emailPassword: { enabled: true },
  // Social providers: no flag here, so IDs from .env.local can switch them on (see socialProvider).
  google: {},
  facebook: {},
  apple: {},
};

/** Normalises a user object from any auth / profile response. */
export function normalizeUser(u) {
  if (!u || typeof u !== 'object') return null;
  const avatar = typeof u.avatar === 'string' && u.avatar ? { url: u.avatar } : u.avatar && typeof u.avatar === 'object' ? u.avatar : u.avatarUrl ? { url: u.avatarUrl } : null;
  return {
    ...u,
    id: u.id != null ? String(u.id) : u.id,
    phone: u.phone ?? (u.phoneNumber ? String(u.phoneNumber).replace(/^\+?91/, '') : null),
    avatar,
    role: u.role || 'user',
  };
}

/** Pulls the user out of an auth response ({ user }, { profile } or the profile itself). */
const userFrom = (data) => normalizeUser(data?.user || data?.profile || (data?.id != null ? data : null));

// Social sign-in IDs can also be set in .env.local; they are used when the server doesn't send them.
const SOCIAL_ENV = {
  google: { clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID },
  facebook: { appId: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID, graphVersion: process.env.NEXT_PUBLIC_FACEBOOK_VERSION || 'v19.0' },
  apple: { clientId: process.env.NEXT_PUBLIC_APPLE_CLIENT_ID },
};

/**
 * One social provider from whatever shape the server uses:
 * { google: { enabled, clientId } } · { google: true } · { googleEnabled, googleClientId } · { social: { google: … } }.
 * A provider is shown when it is enabled and has its ID; an ID in .env.local enables it unless the server says enabled: false.
 */
function socialProvider(p, key) {
  const raw = p[key] ?? p.social?.[key] ?? p.providers?.[key];
  const obj = raw && typeof raw === 'object' ? raw : {};
  const env = SOCIAL_ENV[key];
  const id = key === 'facebook'
    ? obj.appId || obj.clientId || p.facebookAppId || env.appId
    : obj.clientId || obj.appId || obj.serviceId || p[`${key}ClientId`] || env.clientId;
  const serverFlag = typeof raw === 'boolean' ? raw : obj.enabled ?? p[`${key}Enabled`];
  const enabled = serverFlag === false ? false : Boolean(serverFlag || (id && (key === 'facebook' ? env.appId : env.clientId)));
  const placeholder = typeof id === 'string' && /(^|[.\-_])your([.\-_]|$)|xxxx|example|changeme|placeholder/i.test(id);
  const out = { ...obj, enabled: Boolean(enabled && id && !placeholder) };
  if (key === 'facebook') {
    out.appId = id;
    out.graphVersion = obj.graphVersion || obj.version || env.graphVersion;
  } else out.clientId = id;
  return out;
}

// Merge the server's provider config over the fallback so missing keys never break the forms.
function normalizeProviders(p) {
  if (!p || typeof p !== 'object') p = {};
  const pick = (k, alt) => ({ ...FALLBACK_PROVIDERS[k], ...(p[k] || (alt && p[alt]) || {}) });
  return {
    ...p,
    registration: p.registration ?? FALLBACK_PROVIDERS.registration,
    phoneOtp: pick('phoneOtp', 'phone'),
    emailPassword: pick('emailPassword', 'email'),
    google: socialProvider(p, 'google'),
    facebook: socialProvider(p, 'facebook'),
    apple: socialProvider(p, 'apple'),
  };
}

// Browser data sent once per account to POST /account/import-local (keys from the API spec §17.2).
const IMPORT_KEYS = ['vedicdhaam-lang', 'vedicdhaam-city', 'vedicdhaam-jyotish-progress', 'vedicdhaam-vastu-answers-v2'];
const IMPORT_PREFIXES = ['vedicdhaam-samagri-'];

export function collectLocalData() {
  const out = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (IMPORT_KEYS.includes(k) || IMPORT_PREFIXES.some((p) => k.startsWith(p)))) out[k] = localStorage.getItem(k);
    }
  } catch {}
  return out;
}

async function importOnce(userId) {
  const flag = `vedicdhaam-imported-${userId}`;
  try {
    if (localStorage.getItem(flag)) return;
    const map = collectLocalData();
    if (Object.keys(map).length) await importLocal(map);
    localStorage.setItem(flag, new Date().toISOString());
  } catch {}
}

export function AuthProvider({ children }) {
  const { lang, setLang } = useLang();
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [providers, setProviders] = useState(null);
  const [modal, setModal] = useState(null); // { onSuccess, mode } while open

  // Restore the session from the stored refresh token on first load.
  useEffect(() => {
    if (!getRefreshToken()) {
      setReady(true);
      return;
    }
    refreshSession()
      .then(async (data) => userFrom(data) || userFrom((await getProfile()).data))
      .then((u) => setUser(u))
      .catch(() => setUser(null))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    getProviders()
      .then((res) => setProviders(normalizeProviders(res.data)))
      .catch(() => setProviders(normalizeProviders(FALLBACK_PROVIDERS)));
  }, []);

  // One-time upload of progress saved in this browser before the user had an account.
  useEffect(() => {
    if (user?.id) importOnce(user.id);
  }, [user?.id]);

  /* ---------- language preference sync ----------
     On sign-in the account's saved language wins; later toggles by a signed-in user are saved to the account. */
  const userRef = useRef(null);
  const appliedFor = useRef(null);
  const langRef = useRef(lang);
  userRef.current = user;
  langRef.current = lang;

  useEffect(() => {
    if (!user) {
      appliedFor.current = null;
      return;
    }
    if (appliedFor.current !== user.id) {
      appliedFor.current = user.id;
      if (user.language && user.language !== lang) setLang(user.language);
    }
    // Only re-run when the signed-in identity changes, not on every language toggle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    const u = userRef.current;
    if (!u || appliedFor.current !== u.id || u.language === lang) return;
    setUser((prev) => (prev ? { ...prev, language: lang } : prev));
    updatePreferences({ language: lang }).catch(() => {});
  }, [lang]);

  /** Call with the `data` of a successful sign-in response (tokens + user). Resolves to the user. */
  const completeSignIn = useCallback(async (data) => {
    setSession(data);
    let signedIn = userFrom(data);
    if (!signedIn) {
      try {
        signedIn = userFrom((await getProfile()).data);
      } catch {}
    }
    if (data?.isNewUser && signedIn && signedIn.language !== langRef.current) {
      // A brand-new account adopts the language the visitor was already browsing in.
      const language = langRef.current;
      appliedFor.current = signedIn.id;
      signedIn = { ...signedIn, language };
      updatePreferences({ language }).catch(() => {});
    }
    setUser(signedIn);
    return signedIn;
  }, []);

  const refreshUser = useCallback(async () => {
    const { data } = await getProfile();
    const u = userFrom(data);
    setUser(u);
    return u;
  }, []);

  const signOut = useCallback(async () => {
    try {
      await logout();
    } catch {
      setSession(null);
    }
    setUser(null);
  }, []);

  const openSignIn = useCallback((opts = {}) => setModal(opts), []);
  const closeSignIn = useCallback(() => setModal(null), []);

  const onSignedIn = useCallback((signedInUser) => modal?.onSuccess?.(signedInUser), [modal]);

  return (
    <AuthContext.Provider value={{ user, ready, providers, completeSignIn, refreshUser, signOut, setUser, openSignIn, closeSignIn }}>
      {children}
      <SignInModal open={Boolean(modal)} mode={modal?.mode} onClose={closeSignIn} onSignedIn={onSignedIn} />
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

/** Display helpers shared by the header and account pages. */
export const displayName = (user) => user?.name || user?.username || user?.email || (user?.phone ? `+91 ${user.phone}` : '');

export const initials = (user) => {
  const src = user?.name || user?.email || '';
  const parts = src.replace(/@.*/, '').split(/[\s._-]+/).filter(Boolean);
  if (parts.length) return parts.slice(0, 2).map((p) => p[0].toUpperCase()).join('');
  return user?.phone ? user.phone.slice(-2) : '?';
};

/** Only allow same-site relative redirects (blocks //evil.com and javascript: URLs). */
export function safeNext(next, fallback = '/') {
  if (typeof next !== 'string') return fallback;
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback;
  return next;
}
