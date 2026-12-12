'use client';

import { useCallback, useEffect, useState } from 'react';
import { asList } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { ASTROLOGERS, LIVE_SESSIONS } from '@/lib/astrologers';
import { followAstrologer, listAstrologers, listFollowedAstrologers, listLiveSessions, unfollowAstrologer } from '@/lib/services/consult';
import { getHoroscope, listContent } from '@/lib/services/site';

/**
 * Hooks that read public data from the PHP API and fall back to the content bundled with the
 * site when the server is unreachable or has nothing yet. Rendering always starts with the
 * fallback, so pages stay fast and identical on the server and the first client render.
 */

/** Generic: run `fetcher`, map the list, and keep `fallback` unless the server returns rows. */
export function useRemoteList(fetcher, { map = (x) => x, fallback = [], deps = [] } = {}) {
  const [state, setState] = useState({ list: fallback, fromServer: false, loading: true });
  useEffect(() => {
    let alive = true;
    fetcher()
      .then((res) => {
        const rows = asList(res.data).map(map).filter(Boolean);
        if (alive) setState(rows.length ? { list: rows, fromServer: true, loading: false } : { list: fallback, fromServer: false, loading: false });
      })
      .catch(() => alive && setState({ list: fallback, fromServer: false, loading: false }));
    return () => {
      alive = false;
    };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return state;
}

/* ---------------- shared normalisers ---------------- */

export function bi(obj, en, hi) {
  if (obj && typeof obj === 'object' && ('en' in obj || 'hi' in obj)) return { en: obj.en || obj.hi || '', hi: obj.hi || obj.en || '' };
  if (typeof obj === 'string' && obj) return { en: obj, hi: obj };
  if (en || hi) return { en: en || hi || '', hi: hi || en || '' };
  return null;
}

const arr = (v) => {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string' && v) {
    try {
      const j = JSON.parse(v);
      if (Array.isArray(j)) return j;
    } catch {}
    return v.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
};

const daysAgo = (iso) => {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isNaN(t) ? 0 : Math.max(0, Math.round((Date.now() - t) / 86400000));
};

/* ---------------- astrologers & live sessions ---------------- */

export function normalizeAstrologer(a) {
  if (!a || a.id === undefined) return null;
  const name = bi(a.name, a.nameEn, a.nameHi);
  if (!name) return null;
  return {
    id: String(a.id),
    name,
    title: bi(a.title, a.titleEn, a.titleHi) || { en: '', hi: '' },
    bio: bi(a.bio, a.bioEn, a.bioHi) || { en: '', hi: '' },
    skills: arr(a.skills),
    hue: Number(a.hue ?? 28),
    photoUrl: a.photoUrl || a.photo || null,
    languages: arr(a.languages),
    experienceYears: a.experienceYears ?? null,
    rating: a.rating ?? null,
    reviews: a.reviews ?? null,
    isOnline: a.isOnline === undefined ? undefined : Boolean(Number(a.isOnline)),
  };
}

/** Bundled list with string ids, so ids compare the same way as server ids. */
export const LOCAL_ASTROLOGERS = ASTROLOGERS.map((a) => ({ ...a, id: String(a.id) }));

/** GET /astrologers?skill=&q= (all active astrologers when no filter). */
export function useAstrologers({ skill, q } = {}) {
  const s = skill && skill !== 'all' ? skill : undefined;
  return useRemoteList(() => listAstrologers({ skill: s, q: q || undefined, limit: 100 }), {
    map: normalizeAstrologer,
    fallback: LOCAL_ASTROLOGERS.filter((a) => (!s || a.skills.includes(s)) && (!q || a.name.en.toLowerCase().includes(q.toLowerCase()) || a.name.hi.includes(q))),
    deps: [s, q],
  });
}

export function normalizeLiveSession(s) {
  if (!s) return null;
  const astro = s.astrologer ? normalizeAstrologer(s.astrologer) : null;
  return {
    id: String(s.id ?? s.astrologerId),
    astro: String(s.astrologerId ?? astro?.id ?? ''),
    astrologer: astro,
    topic: bi(s.topic, s.topicEn, s.topicHi) || { en: '', hi: '' },
    startsAt: s.startsAt || null,
    status: s.status || 'live',
    streamUrl: s.streamUrl || null,
  };
}

/** GET /live-sessions, ended sessions dropped. */
export function useLiveSessions() {
  return useRemoteList(listLiveSessions, {
    map: (s) => {
      const n = normalizeLiveSession(s);
      return n && n.status !== 'ended' ? n : null;
    },
    fallback: LIVE_SESSIONS.map((s) => ({ ...s, id: String(s.astro), astro: String(s.astro), status: 'live' })),
  });
}

/**
 * GET/POST/DELETE /astrologer-follow. `toggle(id)` asks the visitor to sign in first.
 * Returns { followed: Set<string>, toggle, busyId }.
 */
export function useFollows() {
  const { user, openSignIn } = useAuth();
  const [followed, setFollowed] = useState(() => new Set());
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (!user) {
      setFollowed(new Set());
      return;
    }
    let alive = true;
    listFollowedAstrologers()
      .then((res) => {
        const ids = asList(res.data).map((x) => String(typeof x === 'object' ? x.astrologerId ?? x.astrologer?.id ?? x.id : x));
        if (alive) setFollowed(new Set(ids));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user]);

  const doToggle = useCallback(
    async (id) => {
      const key = String(id);
      const on = followed.has(key);
      setBusyId(key);
      setFollowed((prev) => {
        const next = new Set(prev);
        on ? next.delete(key) : next.add(key);
        return next;
      });
      try {
        await (on ? unfollowAstrologer(id) : followAstrologer(id));
      } catch {
        setFollowed((prev) => {
          const next = new Set(prev);
          on ? next.add(key) : next.delete(key);
          return next;
        });
      } finally {
        setBusyId(null);
      }
    },
    [followed]
  );

  const toggle = useCallback(
    (id) => {
      if (!user) openSignIn({ onSuccess: () => doToggle(id) });
      else doToggle(id);
    },
    [user, openSignIn, doToggle]
  );

  return { followed, toggle, busyId };
}

/* ---------------- CMS content (GET /content?type=) ---------------- */

const CONTENT_MAPS = {
  faq: (c) => {
    const q = bi(c.title, c.titleEn, c.titleHi);
    const a = bi(c.body, c.bodyEn, c.bodyHi);
    return q && a ? { q, a } : null;
  },
  testimonial: (c) => {
    const text = bi(c.body, c.bodyEn, c.bodyHi);
    const d = c.data || {};
    const name = d.name || bi(c.title, c.titleEn)?.en;
    return text && name ? { name, city: bi(d.city) || { en: '', hi: '' }, text } : null;
  },
  blog: (c) => {
    const title = bi(c.title, c.titleEn, c.titleHi);
    const d = c.data || {};
    if (!title) return null;
    return {
      art: ['weekly', 'palm', 'ganesh'].includes(d.art) ? d.art : 'ganesh',
      kicker: bi(d.kicker) || { en: 'Blog', hi: 'ब्लॉग' },
      title,
      author: bi(d.author) || { en: 'Team VedicDhaam', hi: 'टीम वैदिकधाम' },
      daysAgo: daysAgo(d.publishedAt || c.publishedAt || c.createdAt),
      href: d.href || d.url || '/#blogs',
      image: c.image || null,
    };
  },
  video: (c) => {
    const title = bi(c.title, c.titleEn, c.titleHi);
    const d = c.data || {};
    return title ? { tone: d.tone || 'indigo', title, duration: d.duration || '', href: d.url || d.href || '/astrologers' } : null;
  },
  news: (c) => {
    const title = bi(c.title, c.titleEn, c.titleHi);
    const d = c.data || {};
    return title ? { source: d.source || 'VedicDhaam', tone: d.tone || 'rose', title, daysAgo: daysAgo(d.publishedAt || c.createdAt), href: d.url || d.href || '/#blogs' } : null;
  },
  stat: (c) => {
    const label = bi(c.title, c.titleEn, c.titleHi);
    const d = c.data || {};
    const value = bi(d.value) || bi(c.body, c.bodyEn, c.bodyHi);
    return label && value ? { value, label, icon: d.icon || 'Star' } : null;
  },
  hero: (c) => {
    const title = bi(c.title, c.titleEn, c.titleHi);
    const d = c.data || {};
    return title
      ? { id: c.slug || String(c.id), title, sub: bi(c.body, c.bodyEn, c.bodyHi) || bi(d.sub) || { en: '', hi: '' }, cta: bi(d.cta) || { en: 'Explore', hi: 'देखें' }, href: d.href || '/', tone: d.tone || 'saffron', art: d.art || 'love' }
      : null;
  },
};

/**
 * GET /content?type=… mapped to the shape the page already renders.
 * @param {'faq'|'testimonial'|'blog'|'video'|'news'|'stat'|'hero'|string} type
 */
export function useContent(type, fallback, map = CONTENT_MAPS[type]) {
  return useRemoteList(() => listContent(type), {
    map: (c) => (c && (c.active === undefined || Number(c.active)) ? (map || ((x) => x))(c) : null),
    fallback,
    deps: [type],
  }).list;
}

/* ---------------- horoscopes (GET /horoscopes?sign=&period=&period_key=) ---------------- */

const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Lays the admin-written horoscope over the generated one: text, area texts and scores. */
export function mergeHoroscope(local, server) {
  if (!local || !server) return local;
  const score = (v, d) => (v === undefined || v === null || v === '' || Number.isNaN(Number(v)) ? d : Math.max(0, Math.min(100, Number(v))));
  const sc = server.scores || server;
  return {
    ...local,
    text: bi(server.text, server.textEn, server.textHi) || local.text,
    love: bi(server.loveText, server.loveTextEn, server.loveTextHi) || local.love,
    career: bi(server.careerText, server.careerTextEn, server.careerTextHi) || local.career,
    health: bi(server.healthText, server.healthTextEn, server.healthTextHi) || local.health,
    scores: { love: score(sc.love, local.scores.love), career: score(sc.career, local.scores.career), health: score(sc.health, local.scores.health), luck: score(sc.luck, local.scores.luck) },
    fromServer: true,
  };
}

/**
 * Admin-written horoscope for one sign and period, or null (then the page keeps its generated text).
 * The daily one is asked for by date; weekly / monthly use the server's current period.
 */
export function useServerHoroscope(sign, period, today) {
  const [row, setRow] = useState(null);
  const periodKey = period === 'daily' && today ? ymd(today) : undefined;
  useEffect(() => {
    if (!sign || !today) return;
    let alive = true;
    setRow(null);
    getHoroscope({ sign, period, periodKey })
      .then((res) => {
        const d = res.data;
        const r = Array.isArray(d) ? d.find((x) => x.sign === sign) || d[0] : d?.horoscope || d;
        if (alive && r && (r.text || r.textEn || r.textHi)) setRow(r);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [sign, period, periodKey]); // eslint-disable-line react-hooks/exhaustive-deps
  return row;
}
