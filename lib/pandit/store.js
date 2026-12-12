'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { asList } from '@/lib/api';
import { useLang } from '@/lib/i18n';
import * as P from '@/lib/services/panditSangh';
import * as CATALOG from './catalog';
import { downloadText, yajmansToCsv } from './csv';

/**
 * Pandit Sangh data store, backed by the VedicDhaam API (lib/services/panditSangh.js).
 *
 * The signed-in pandit's real id is mapped to the literal "me" (ME) inside this store, so components
 * can keep comparing ids with ME. Ids going back to the server are mapped from ME to the real id.
 * Every id is handled as a string.
 *
 * Actions are async. On failure they set `error` (shown by the provider as a dismissible bar)
 * and resolve to null / false instead of throwing.
 */
export const ME = 'me';

const S = (v) => (v === null || v === undefined || v === '' ? v : String(v));
const nowIso = () => new Date().toISOString();

const EMPTY = {
  me: null,
  myId: null, // real server id of my pandit profile
  pandits: [], // directory + any pandit summaries seen in other responses
  profiles: {}, // id → public profile extras { endorsements, connectionCount, connection }
  yajmans: [],
  jobs: [],
  connections: [],
  messages: [],
  ledger: [],
  earnings: null,
  endorsements: [],
  notices: [],
  catalog: CATALOG,
};

const errText = (err) => ({
  en: err?.message || 'Something went wrong. Please try again.',
  hi: err?.status === 0 ? 'सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।' : err?.message || 'कुछ गलत हो गया। कृपया पुनः प्रयास करें।',
});

/* ---------------- normalisers (server → store) ---------------- */

function makeNorm(myId) {
  const id = (v) => {
    const s = S(v);
    return s && myId && s === myId ? ME : s;
  };
  const pandit = (p) => (p && typeof p === 'object' ? { ...p, id: id(p.id ?? p.panditId), name: p.name || '', languages: p.languages || [], specialities: p.specialities || [] } : null);
  const job = (j) => {
    if (!j) return null;
    const team = asList(j.team).map((m) => ({ ...m, panditId: id(m.panditId ?? m.pandit?.id ?? m.id), weight: Number(m.weight) || 0 }));
    const applicants = asList(j.applicants).map((a) => ({ ...a, panditId: id(a.panditId ?? a.pandit?.id ?? a.id), at: a.at || a.createdAt }));
    return { ...j, id: S(j.id), postedBy: id(j.postedBy ?? j.poster?.id), total: Number(j.total) || 0, needed: Number(j.needed) || 1, team, applicants, status: j.status || 'open' };
  };
  const conn = (c) => ({ ...c, id: S(c.id), from: id(c.from ?? c.fromPanditId), to: id(c.to ?? c.toPanditId), at: c.at || c.createdAt });
  const msg = (m) => ({ ...m, id: S(m.id), from: id(m.from ?? m.fromPanditId), to: id(m.to ?? m.toPanditId), at: m.at || m.createdAt || nowIso() });
  const ledger = (l) => ({ ...l, id: S(l.id), jobId: S(l.jobId), panditId: l.panditId === null || l.panditId === undefined ? 'platform' : id(l.panditId), amount: Number(l.amount) || 0, at: l.at || l.createdAt });
  const notice = (n) => ({
    ...n,
    id: S(n.id),
    text: n.text && typeof n.text === 'object' ? n.text : { en: n.textEn ?? n.text ?? '', hi: n.textHi ?? n.textEn ?? n.text ?? '' },
    at: n.at || n.createdAt,
    read: Boolean(n.read ?? n.readAt),
  });
  const yajman = (y) => ({
    family: [],
    ancestors: [],
    traditions: [],
    tags: [],
    history: [],
    remediesSent: [],
    ...y,
    id: S(y.id),
    ownerId: ME,
    rashi: y.rashi === null || y.rashi === undefined ? '' : String(y.rashi),
    ancestors: asList(y.ancestors).map((a) => ({ ...a, tithi: a.tithi === null || a.tithi === undefined ? '' : String(a.tithi) })),
    traditions: asList(y.traditions),
    history: asList(y.history).map((h) => ({ ...h, id: S(h.id), amount: Number(h.amount) || 0 })),
    remediesSent: asList(y.remediesSent).map((r) => ({ ...r, id: S(r.id), at: r.at || r.sentAt || r.createdAt })),
  });
  return { id, pandit, job, conn, msg, ledger, notice, yajman };
}

/** Pandit summaries embedded in other responses (poster, team, applicants, thread partners…). */
function collectPandits(value, out = []) {
  if (!value || typeof value !== 'object') return out;
  if (Array.isArray(value)) {
    value.forEach((v) => collectPandits(v, out));
    return out;
  }
  for (const k of ['poster', 'pandit', 'other', 'fromPandit', 'toPandit', 'withPandit']) {
    const p = value[k];
    if (p && typeof p === 'object' && (p.id ?? p.panditId) !== undefined && p.name) out.push(p);
  }
  for (const k of ['pandits', 'summaries', 'team', 'applicants', 'participants']) {
    const v = value[k];
    if (Array.isArray(v)) v.forEach((x) => (x && x.name && x.id !== undefined && !x.panditId ? out.push(x) : collectPandits(x, out)));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([pid, x]) => x && typeof x === 'object' && x.name && out.push({ id: pid, ...x }));
  }
  return out;
}

const upsert = (list, items, key = 'id') => {
  const map = new Map(list.map((x) => [x[key], x]));
  items.filter(Boolean).forEach((x) => map.set(x[key], { ...(map.get(x[key]) || {}), ...x }));
  return [...map.values()];
};

const is404 = (err) => err?.status === 404 || err?.code === 'NOT_FOUND';

/* ---------------- provider ---------------- */

const PanditContext = createContext(null);

export function PanditStoreProvider({ children }) {
  const { user, ready } = useAuth();
  const [state, setState] = useState(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState(null);
  const myIdRef = useRef(null);
  myIdRef.current = state.myId;

  const norm = useCallback(() => makeNorm(myIdRef.current), []);
  const sid = useCallback((v) => (v === ME ? myIdRef.current : S(v)), []);

  const addPandits = useCallback((raw) => {
    const n = norm();
    const list = collectPandits(raw).map(n.pandit).filter((p) => p && p.id && p.id !== ME);
    if (list.length) setState((s) => ({ ...s, pandits: upsert(s.pandits, list) }));
  }, [norm]);

  /** Wraps an action: busy counter + error bar. Resolves to the action's value or `fallback`. */
  const run = useCallback(async (fn, fallback = null) => {
    setBusy((b) => b + 1);
    setError(null);
    try {
      return await fn();
    } catch (err) {
      setError(errText(err));
      return fallback;
    } finally {
      setBusy((b) => b - 1);
    }
  }, []);

  /* ---------- loaders ---------- */

  const loadJobs = useCallback(async () => {
    const scopes = myIdRef.current ? ['open', 'posted', 'mine'] : ['open'];
    const res = await Promise.allSettled(scopes.map((scope) => P.listJobs({ scope })));
    const n = norm();
    const raw = res.flatMap((r) => (r.status === 'fulfilled' ? asList(r.value.data) : []));
    addPandits(raw);
    setState((s) => ({ ...s, jobs: upsert([], raw.map(n.job)) }));
  }, [norm, addPandits]);

  const loadYajmans = useCallback(async () => {
    const res = await P.listYajmans();
    const n = norm();
    setState((s) => ({ ...s, yajmans: asList(res.data).map(n.yajman) }));
  }, [norm]);

  const loadConnections = useCallback(async () => {
    const res = await P.listConnections();
    addPandits(res.data);
    const n = norm();
    setState((s) => ({ ...s, connections: asList(res.data).map(n.conn) }));
  }, [norm, addPandits]);

  const loadThreads = useCallback(async () => {
    const res = await P.listMessageThreads();
    const n = norm();
    const threads = asList(res.data);
    addPandits(threads);
    const last = threads.map((th) => th.lastMessage || th.last || th.message).filter(Boolean).map(n.msg);
    setState((s) => ({ ...s, messages: upsert(s.messages, last).sort((a, b) => (a.at || '').localeCompare(b.at || '')) }));
  }, [norm, addPandits]);

  const loadEarnings = useCallback(async () => {
    const res = await P.getEarnings();
    const n = norm();
    const e = res.data || {};
    setState((s) => ({ ...s, earnings: e, ledger: asList(e.payouts).map((l) => n.ledger({ panditId: myIdRef.current, kind: 'payout', ...l })) }));
  }, [norm]);

  const loadNotices = useCallback(async () => {
    const res = await P.listNotices();
    const n = norm();
    setState((s) => ({ ...s, notices: asList(res.data).map(n.notice).slice(0, 30) }));
  }, [norm]);

  const loadDirectory = useCallback(async (filters = {}) => {
    const res = await P.listPandits(filters);
    const n = norm();
    const list = asList(res.data).map(n.pandit).filter((p) => p && p.id !== ME);
    setState((s) => ({ ...s, pandits: upsert(s.pandits, list) }));
    return list;
  }, [norm]);

  const loadAll = useCallback(async () => {
    // Catalog is public; fall back to the bundled one.
    P.getCatalog()
      .then((res) => res.data && setState((s) => ({ ...s, catalog: { ...CATALOG, ...res.data } })))
      .catch(() => {});

    if (!user) {
      myIdRef.current = null;
      setState((s) => ({ ...EMPTY, catalog: s.catalog }));
      await loadJobs().catch(() => {});
      setLoaded(true);
      return;
    }

    let me = null;
    try {
      const res = await P.getMyPandit();
      me = res.data && (res.data.pandit || res.data);
      if (me && !me.id && !me.name) me = null;
    } catch (err) {
      if (!is404(err)) setError(errText(err));
    }
    const myId = me ? S(me.id) : null;
    myIdRef.current = myId;
    setState((s) => ({ ...EMPTY, catalog: s.catalog, myId, me: me ? { ...me, id: ME, languages: me.languages || [], specialities: me.specialities || [] } : null }));

    const tasks = [loadJobs(), loadDirectory()];
    if (myId) tasks.push(loadYajmans(), loadConnections(), loadThreads(), loadEarnings(), loadNotices());
    await Promise.allSettled(tasks);
    setLoaded(true);
  }, [user, loadJobs, loadDirectory, loadYajmans, loadConnections, loadThreads, loadEarnings, loadNotices]);

  useEffect(() => {
    if (!ready) return;
    setLoaded(false);
    loadAll();
    // Reload only when the signed-in identity changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, user?.id]);

  /* ---------- profile (POST / PUT / DELETE /pandit-sangh/me) ---------- */

  const saveProfile = useCallback(
    (profile) =>
      run(async () => {
        const { id, rating, reviews, worksDone, yajmanCount, verified, createdAt, updatedAt, ...body } = profile;
        if (myIdRef.current) await P.updateMyPandit(body);
        else await P.createMyPandit(body);
        await loadAll();
        return true;
      }, false),
    [run, loadAll]
  );

  const resetAll = useCallback(
    () =>
      run(async () => {
        await P.deleteMyPandit();
        await loadAll();
        return true;
      }, false),
    [run, loadAll]
  );

  /* ---------- yajmans ---------- */

  const upsertYajman = useCallback((raw) => {
    if (!raw || typeof raw !== 'object' || raw.id === undefined) return null;
    const y = norm().yajman(raw);
    setState((s) => ({ ...s, yajmans: upsert(s.yajmans, [y]) }));
    return y;
  }, [norm]);

  const loadYajman = useCallback(
    async (id) => {
      try {
        const res = await P.getYajman(id);
        return upsertYajman(res.data?.yajman || res.data);
      } catch (err) {
        if (!is404(err)) setError(errText(err));
        return null;
      }
    },
    [upsertYajman]
  );

  /** Create or update. Resolves to the yajman id (or null on failure). */
  const saveYajman = useCallback(
    (y) =>
      run(async () => {
        const { id, ownerId, history, remediesSent, createdAt, updatedAt, ...body } = y;
        const res = id ? await P.updateYajman(id, body) : await P.createYajman(body);
        const saved = upsertYajman(res.data?.yajman || res.data);
        const newId = saved?.id || S(id) || S(res.data?.id);
        if (!saved && newId) await loadYajman(newId);
        else if (!newId) await loadYajmans();
        return newId;
      }),
    [run, upsertYajman, loadYajman, loadYajmans]
  );

  const deleteYajman = useCallback(
    (id) =>
      run(async () => {
        await P.deleteYajman(id);
        setState((s) => ({ ...s, yajmans: s.yajmans.filter((y) => y.id !== id) }));
        return true;
      }, false),
    [run]
  );

  /** Resolves to { imported, skippedDuplicates } or null. */
  const importYajmans = useCallback(
    (list) =>
      run(async () => {
        const res = await P.importYajmans(list);
        await Promise.allSettled([loadYajmans(), loadNotices()]);
        const d = res.data || {};
        return { imported: d.imported ?? (asList(d.yajmans).length || list.length), skippedDuplicates: d.skippedDuplicates ?? 0 };
      }),
    [run, loadYajmans, loadNotices]
  );

  /** Downloads the register as CSV: server export, or the browser builder if the server sends JSON / fails. */
  const exportCsv = useCallback(async () => {
    const name = `yajman-bahi-${new Date().toISOString().slice(0, 10)}.csv`;
    try {
      const out = await P.exportYajmans();
      if (typeof out === 'string' && out.trim()) return downloadText(name, out.startsWith('﻿') ? out.slice(1) : out);
      const csv = out?.data?.csv || (typeof out?.data === 'string' ? out.data : null);
      if (csv) return downloadText(name, csv);
    } catch {}
    downloadText(name, yajmansToCsv(state.yajmans));
  }, [state.yajmans]);

  const addHistory = useCallback(
    (yajmanId, entry) =>
      run(async () => {
        await P.addYajmanHistory(yajmanId, { ...entry, amount: Number(entry.amount) || 0 });
        await loadYajman(yajmanId);
        loadEarnings().catch(() => {});
        return true;
      }, false),
    [run, loadYajman, loadEarnings]
  );

  const logRemedySent = useCallback(
    (yajmanId, text, via) =>
      run(async () => {
        await P.logYajmanRemedy(yajmanId, text, via);
        await loadYajman(yajmanId);
        return true;
      }, false),
    [run, loadYajman]
  );

  const markTraditionDone = useCallback(
    (yajmanId, key, date) =>
      run(async () => {
        await P.markYajmanTradition(yajmanId, key, date);
        setState((s) => ({
          ...s,
          yajmans: s.yajmans.map((y) => (y.id === yajmanId ? { ...y, traditions: y.traditions.map((t) => (t.key === key ? { ...t, lastDone: date } : t)) } : y)),
        }));
        return true;
      }, false),
    [run]
  );

  /* ---------- network ---------- */

  const loadPandit = useCallback(
    async (id) => {
      const serverId = sid(id);
      if (!serverId) return null;
      try {
        const res = await P.getPandit(serverId);
        const raw = res.data?.pandit || res.data;
        if (!raw) return null;
        const n = norm();
        const p = n.pandit({ ...raw, id: raw.id ?? serverId });
        const extras = {
          endorsements: res.data.endorsements || raw.endorsements || {},
          connectionCount: res.data.connectionCount ?? raw.connectionCount,
          connection: res.data.connection ?? raw.connection ?? null,
          jobs: asList(res.data.jobs || res.data.sharedJobs).map(n.job),
        };
        addPandits(res.data);
        setState((s) => ({
          ...s,
          pandits: p.id === ME ? s.pandits : upsert(s.pandits, [p]),
          profiles: { ...s.profiles, [p.id]: extras },
          jobs: extras.jobs.length ? upsert(s.jobs, extras.jobs) : s.jobs,
        }));
        return p;
      } catch (err) {
        if (!is404(err)) setError(errText(err));
        return null;
      }
    },
    [sid, norm, addPandits]
  );

  const connect = useCallback(
    (panditId) =>
      run(async () => {
        await P.requestConnection(sid(panditId));
        await loadConnections();
        return true;
      }, false),
    [run, sid, loadConnections]
  );

  const respondConnection = useCallback(
    (id, accept) =>
      run(async () => {
        if (accept) await P.acceptConnection(id);
        else await P.removeConnection(id);
        await Promise.allSettled([loadConnections(), loadNotices()]);
        return true;
      }, false),
    [run, loadConnections, loadNotices]
  );

  const removeConnection = useCallback(
    (id) =>
      run(async () => {
        await P.removeConnection(id);
        setState((s) => ({ ...s, connections: s.connections.filter((c) => c.id !== id) }));
        return true;
      }, false),
    [run]
  );

  /** Toggles my endorsement of `skill` on a pandit. */
  const endorse = useCallback(
    (panditId, skill) =>
      run(async () => {
        const byMe = state.profiles[panditId]?.endorsements?.[skill]?.byMe;
        if (byMe) await P.removeEndorsement(sid(panditId), skill);
        else await P.endorse(sid(panditId), skill);
        await loadPandit(panditId);
        return true;
      }, false),
    [run, sid, state.profiles, loadPandit]
  );

  /* ---------- messages ---------- */

  /** Fetches new messages with one pandit (called on open and every 20 s by the Messages page). */
  const loadConversation = useCallback(
    async (withId) => {
      const serverId = sid(withId);
      if (!serverId) return;
      const lastId = state.messages
        .filter((m) => (m.from === withId && m.to === ME) || (m.from === ME && m.to === withId))
        .map((m) => Number(m.id))
        .filter(Number.isFinite)
        .reduce((a, b) => Math.max(a, b), 0);
      try {
        const res = await P.listMessages(serverId, lastId);
        const n = norm();
        const list = asList(res.data).map(n.msg);
        if (list.length) setState((s) => ({ ...s, messages: upsert(s.messages, list).sort((a, b) => (a.at || '').localeCompare(b.at || '')) }));
      } catch (err) {
        if (err?.status !== 0) setError(errText(err));
      }
    },
    [sid, norm, state.messages]
  );

  const sendMessage = useCallback(
    (to, text) =>
      run(async () => {
        const res = await P.sendMessage(sid(to), text);
        const raw = res.data?.message || res.data;
        if (raw && raw.id !== undefined && raw.text !== undefined) {
          const m = norm().msg(raw);
          setState((s) => ({ ...s, messages: upsert(s.messages, [m]) }));
        } else await loadConversation(to);
        return true;
      }, false),
    [run, sid, norm, loadConversation]
  );

  /* ---------- work board ---------- */

  const upsertJob = useCallback(
    (raw) => {
      if (!raw || typeof raw !== 'object' || raw.id === undefined) return null;
      addPandits(raw);
      const j = norm().job(raw);
      setState((s) => ({ ...s, jobs: upsert(s.jobs, [j]) }));
      return j;
    },
    [norm, addPandits]
  );

  /** GET one job (public read) with poster / team / applicant summaries. */
  const loadJob = useCallback(
    async (id) => {
      try {
        const res = await P.getJob(id);
        const d = res.data || {};
        addPandits(d);
        const j = upsertJob(d.job ? { ...d.job, poster: d.poster ?? d.job.poster } : d);
        if (d.myLedger || d.ledger) {
          const n = norm();
          const rows = asList(d.ledger || [d.myLedger]).filter(Boolean).map(n.ledger);
          setState((s) => ({ ...s, ledger: upsert(s.ledger, rows) }));
        }
        return j;
      } catch (err) {
        if (!is404(err)) setError(errText(err));
        return null;
      }
    },
    [addPandits, upsertJob, norm]
  );

  const afterJob = useCallback(async (jobId) => {
    await loadJob(jobId);
  }, [loadJob]);

  /** Resolves to the new job id (or null). */
  const postJob = useCallback(
    (job) =>
      run(async () => {
        const res = await P.postJob(job);
        const saved = upsertJob(res.data?.job || res.data);
        const id = saved?.id || S(res.data?.id);
        if (id && !saved) await loadJob(id);
        if (!id) await loadJobs();
        return id;
      }),
    [run, upsertJob, loadJob, loadJobs]
  );

  const jobAction = useCallback(
    (fn) =>
      (jobId, ...args) =>
        run(async () => {
          await fn(jobId, ...args);
          await afterJob(jobId);
          return true;
        }, false),
    [run, afterJob]
  );

  const applyJob = useMemo(() => jobAction((jobId, note) => P.applyJob(jobId, note)), [jobAction]);
  const withdrawJob = useMemo(() => jobAction((jobId) => P.withdrawJob(jobId)), [jobAction]);
  const hire = useMemo(() => jobAction((jobId, panditId, role = 'sahayak') => P.hire(jobId, sid(panditId), role)), [jobAction, sid]);
  const declineApplicant = useMemo(() => jobAction((jobId, panditId) => P.declineApplicant(jobId, sid(panditId))), [jobAction, sid]);
  const setTeam = useMemo(() => jobAction((jobId, team) => P.replaceTeam(jobId, team.map((m) => ({ ...m, panditId: sid(m.panditId) })))), [jobAction, sid]);
  const setJobStatus = useMemo(() => jobAction((jobId, status) => P.setJobStatus(jobId, status)), [jobAction]);

  const releasePayment = useCallback(
    (jobId) =>
      run(async () => {
        await P.releasePayment(jobId);
        await Promise.allSettled([afterJob(jobId), loadEarnings(), loadNotices()]);
        return true;
      }, false),
    [run, afterJob, loadEarnings, loadNotices]
  );

  const deleteJob = useCallback(
    (jobId) =>
      run(async () => {
        await P.deleteJob(jobId);
        setState((s) => ({ ...s, jobs: s.jobs.filter((j) => j.id !== jobId) }));
        return true;
      }, false),
    [run]
  );

  /* ---------- misc ---------- */

  const markNoticesRead = useCallback(
    () =>
      run(async () => {
        await P.markNoticesRead();
        setState((s) => ({ ...s, notices: s.notices.map((n) => ({ ...n, read: true })) }));
        return true;
      }, false),
    [run]
  );

  const value = useMemo(() => {
    const panditById = (id) => {
      const key = S(id);
      if (key === ME || (key && key === state.myId)) return state.me;
      return state.pandits.find((p) => p.id === key) || null;
    };
    const isMe = (id) => id === ME || (Boolean(state.myId) && S(id) === state.myId);
    const connectionWith = (id) => {
      const key = isMe(id) ? ME : S(id);
      return state.connections.find((c) => (c.from === ME && c.to === key) || (c.to === ME && c.from === key)) || null;
    };
    return {
      ...state,
      loaded,
      busy: busy > 0,
      error,
      clearError: () => setError(null),
      signedIn: Boolean(user),
      myYajmans: state.yajmans,
      panditById,
      connectionWith,
      isMe,
      reload: loadAll,
      loadDirectory,
      loadJob,
      loadJobs,
      loadYajman,
      loadPandit,
      loadConversation,
      loadThreads,
      saveProfile,
      saveYajman,
      deleteYajman,
      importYajmans,
      exportCsv,
      addHistory,
      logRemedySent,
      markTraditionDone,
      connect,
      respondConnection,
      removeConnection,
      endorse,
      sendMessage,
      postJob,
      applyJob,
      withdrawJob,
      hire,
      declineApplicant,
      setTeam,
      setJobStatus,
      releasePayment,
      deleteJob,
      markNoticesRead,
      resetAll,
    };
  }, [state, loaded, busy, error, user, loadAll, loadDirectory, loadJob, loadJobs, loadYajman, loadPandit, loadConversation, loadThreads, saveProfile, saveYajman, deleteYajman, importYajmans, exportCsv, addHistory, logRemedySent, markTraditionDone, connect, respondConnection, removeConnection, endorse, sendMessage, postJob, applyJob, withdrawJob, hire, declineApplicant, setTeam, setJobStatus, releasePayment, deleteJob, markNoticesRead, resetAll]);

  return (
    <PanditContext.Provider value={value}>
      {children}
      {error && <ErrorBar error={error} onClose={() => setError(null)} />}
    </PanditContext.Provider>
  );
}

function ErrorBar({ error, onClose }) {
  const { lang } = useLang();
  return (
    <div
      role="alert"
      style={{
        position: 'fixed',
        left: '50%',
        bottom: 20,
        transform: 'translateX(-50%)',
        zIndex: 1000,
        maxWidth: 'min(560px, calc(100vw - 32px))',
        display: 'flex',
        gap: 12,
        alignItems: 'center',
        padding: '10px 14px',
        borderRadius: 10,
        background: '#7f1d1d',
        color: '#fff',
        boxShadow: '0 8px 24px rgba(0,0,0,.25)',
        fontSize: '0.92rem',
      }}
    >
      <span style={{ flex: 1 }}>{error[lang] || error.en}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss" style={{ background: 'none', border: 0, color: 'inherit', fontSize: '1.2rem', cursor: 'pointer' }}>
        ×
      </button>
    </div>
  );
}

export function usePandit() {
  const ctx = useContext(PanditContext);
  if (!ctx) throw new Error('usePandit must be used inside <PanditStoreProvider>');
  return ctx;
}

/** Display name in the active language. */
export const panditName = (p, lang) => (!p ? '' : lang === 'hi' && p.nameHi ? p.nameHi : p.name);
