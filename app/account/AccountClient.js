'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { asList } from '@/lib/api';
import { useAuth, displayName } from '@/lib/auth';
import { useLang } from '@/lib/i18n';
import { CITIES } from '@/lib/panchang';
import { Avatar } from '@/components/auth/UserMenu';
import { PasswordInput } from '@/components/auth/EmailAuthForm';
import PasswordStrength, { isStrongPassword } from '@/components/auth/PasswordStrength';
import { authErrorMessage } from '@/components/auth/errors';
import * as authApi from '@/lib/services/auth';
import * as accountApi from '@/lib/services/account';
import * as consultApi from '@/lib/services/consult';
import * as shopApi from '@/lib/services/shop';
import * as dataApi from '@/lib/services/userData';
import styles from './account.module.css';

const TABS = [
  { key: 'profile', label: { en: 'Profile', hi: 'प्रोफ़ाइल' } },
  { key: 'security', label: { en: 'Sign-in & security', hi: 'साइन-इन व सुरक्षा' } },
  { key: 'bookings', label: { en: 'Bookings', hi: 'बुकिंग' } },
  { key: 'orders', label: { en: 'Orders', hi: 'ऑर्डर' } },
  { key: 'kundlis', label: { en: 'Kundlis', hi: 'कुंडलियाँ' } },
  { key: 'saved', label: { en: 'Saved results', hi: 'सहेजे परिणाम' } },
  { key: 'readings', label: { en: 'AI readings', hi: 'AI रीडिंग' } },
  { key: 'following', label: { en: 'Following', hi: 'फ़ॉलो' } },
];

/* ---------------- helpers ---------------- */

/** Loads `fn()` (an API call) and exposes { data, list, error, loading, reload }. */
function useLoad(fn, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(fn, deps);
  const reload = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await load();
      setState({ data: res?.data ?? null, meta: res?.meta, error: null, loading: false });
    } catch (err) {
      setState({ data: null, error: err, loading: false });
    }
  }, [load]);
  useEffect(() => {
    reload();
  }, [reload]);
  return { ...state, list: asList(state.data), reload };
}

const fmtDate = (v, lang) => {
  if (!v) return '';
  const d = new Date(String(v).includes('T') || String(v).length > 10 ? v : `${v}T00:00:00`);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};
const rupees = (n) => (n == null ? '' : `₹${Number(n).toLocaleString('en-IN')}`);
const bi = (v) => (v && typeof v === 'object' ? v : { en: v ?? '', hi: v ?? '' });

function Status({ value }) {
  if (!value) return null;
  return <span className={`${styles.badge} ${styles[`b_${String(value).toLowerCase()}`] || ''}`}>{String(value).replace(/_/g, ' ')}</span>;
}

function Box({ title, children, actions }) {
  return (
    <section className={styles.box}>
      <div className={styles.boxHead}>
        <h2>{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

function Loadable({ state, empty, children }) {
  const { t } = useLang();
  if (state.loading && !state.data) return <p className="muted">{t({ en: 'Loading…', hi: 'लोड हो रहा है…' })}</p>;
  if (state.error) {
    return (
      <p className="error-text" role="alert">
        {t(authErrorMessage(state.error) || { en: 'Could not load.', hi: 'लोड नहीं हो सका।' })}{' '}
        <button type="button" className={styles.link} onClick={state.reload}>
          {t({ en: 'Retry', hi: 'पुनः प्रयास' })}
        </button>
      </p>
    );
  }
  if (!state.list.length && empty) return <p className="muted">{t(empty)}</p>;
  return children;
}

/** Runs an async action, reports errors through `onError`, and returns whether it succeeded. */
function useAction() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const run = async (fn, okMsg) => {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      if (okMsg) setMsg({ ok: true, text: okMsg });
      return true;
    } catch (err) {
      setMsg({ ok: false, text: authErrorMessage(err) || { en: err.message, hi: err.message } });
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, msg, run, setMsg };
}

function Msg({ msg }) {
  const { t } = useLang();
  if (!msg) return null;
  return (
    <p className={msg.ok ? styles.ok : 'error-text'} role={msg.ok ? 'status' : 'alert'}>
      {t(msg.text)}
    </p>
  );
}

/* ---------------- profile ---------------- */

function ProfileTab() {
  const { t, lang, setLang } = useLang();
  const { user, refreshUser, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name || '', city: user.city || '', state: user.state || '', dob: user.dob || '' });
  const save = useAction();

  const [username, setUsername] = useState(user.username || '');
  const [available, setAvailable] = useState(null);
  const uname = useAction();

  const avatar = useAction();
  const [avatarUrl, setAvatarUrl] = useState('');

  const prefs = useLoad(() => accountApi.getPreferences(), []);
  const prefAct = useAction();
  const p = prefs.data || {};

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const checkName = async () => {
    setAvailable(null);
    if (!/^[a-z0-9_.]{3,30}$/i.test(username)) {
      uname.setMsg({ ok: false, text: { en: 'Use 3–30 letters, digits, dot or underscore.', hi: '3–30 अक्षर, अंक, डॉट या अंडरस्कोर उपयोग करें।' } });
      return;
    }
    try {
      const { data } = await authApi.checkUsername(username);
      setAvailable(Boolean(data?.available ?? data?.isAvailable ?? data === true));
    } catch (err) {
      uname.setMsg({ ok: false, text: authErrorMessage(err) });
    }
  };

  const updatePref = async (patch) => {
    const ok = await prefAct.run(() => accountApi.updatePreferences(patch), { en: 'Preferences saved.', hi: 'प्राथमिकताएँ सहेजी गईं।' });
    if (ok) {
      if (patch.language) setLang(patch.language);
      if (patch.cityId) {
        try {
          localStorage.setItem('vedicdhaam-city', JSON.stringify(patch.cityId));
        } catch {}
      }
      prefs.reload();
    }
  };

  return (
    <>
      <Box title={t({ en: 'Personal details', hi: 'व्यक्तिगत विवरण' })}>
        <form
          className={styles.grid}
          onSubmit={async (e) => {
            e.preventDefault();
            if (await save.run(() => authApi.updateProfile({ name: form.name.trim(), city: form.city.trim(), state: form.state.trim(), dob: form.dob || undefined }), { en: 'Profile saved.', hi: 'प्रोफ़ाइल सहेजी गई।' }))
              refreshUser().catch(() => setUser((u) => ({ ...u, ...form })));
          }}
        >
          <label>
            {t({ en: 'Name', hi: 'नाम' })}
            <input className="input" value={form.name} maxLength={80} onChange={set('name')} />
          </label>
          <label>
            {t({ en: 'Date of birth', hi: 'जन्म तिथि' })}
            <input className="input" type="date" value={form.dob} onChange={set('dob')} />
          </label>
          <label>
            {t({ en: 'City', hi: 'शहर' })}
            <input className="input" value={form.city} maxLength={80} onChange={set('city')} />
          </label>
          <label>
            {t({ en: 'State', hi: 'राज्य' })}
            <input className="input" value={form.state} maxLength={80} onChange={set('state')} />
          </label>
          <p className={styles.full + ' muted'}>
            {user.email && <>{t({ en: 'Email', hi: 'ईमेल' })}: <b>{user.email}</b> · </>}
            {user.phone && <>{t({ en: 'Mobile', hi: 'मोबाइल' })}: <b>+91 {user.phone}</b></>}
          </p>
          <div className={styles.full}>
            <button className="btn btn-primary" disabled={save.busy}>
              {t({ en: 'Save', hi: 'सहेजें' })}
            </button>
            <Msg msg={save.msg} />
          </div>
        </form>
      </Box>

      <Box title={t({ en: 'Photo', hi: 'फ़ोटो' })}>
        <div className={styles.avatarRow}>
          <Avatar user={user} size={72} />
          <div className={styles.stack}>
            <label className="btn btn-ghost btn-sm">
              {t({ en: 'Upload photo (jpg/png/webp, ≤ 2 MB)', hi: 'फ़ोटो अपलोड करें (jpg/png/webp, ≤ 2 MB)' })}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  if (file.size > 2 * 1024 * 1024) {
                    avatar.setMsg({ ok: false, text: { en: 'Photo is larger than 2 MB.', hi: 'फ़ोटो 2 MB से बड़ी है।' } });
                    return;
                  }
                  if (await avatar.run(() => accountApi.uploadAvatar(file), { en: 'Photo updated.', hi: 'फ़ोटो अपडेट हुई।' })) refreshUser().catch(() => {});
                }}
              />
            </label>
            <form
              className={styles.inline}
              onSubmit={async (e) => {
                e.preventDefault();
                if (!/^https?:\/\//.test(avatarUrl)) return;
                if (await avatar.run(() => authApi.setAvatarUrl(avatarUrl), { en: 'Photo updated.', hi: 'फ़ोटो अपडेट हुई।' })) {
                  setAvatarUrl('');
                  refreshUser().catch(() => {});
                }
              }}
            >
              <input className="input" type="url" placeholder="https://…" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} aria-label={t({ en: 'Photo URL', hi: 'फ़ोटो URL' })} />
              <button className="btn btn-ghost btn-sm" disabled={avatar.busy || !avatarUrl}>
                {t({ en: 'Use URL', hi: 'URL उपयोग करें' })}
              </button>
            </form>
            {user.avatar?.url && (
              <button
                type="button"
                className={styles.link}
                onClick={async () => {
                  if (await avatar.run(() => authApi.removeAvatar(), { en: 'Photo removed.', hi: 'फ़ोटो हटाई गई।' })) setUser((u) => ({ ...u, avatar: null }));
                }}
              >
                {t({ en: 'Remove photo', hi: 'फ़ोटो हटाएँ' })}
              </button>
            )}
            <Msg msg={avatar.msg} />
          </div>
        </div>
      </Box>

      <Box title={t({ en: 'Username', hi: 'यूज़रनेम' })}>
        <form
          className={styles.inline}
          onSubmit={async (e) => {
            e.preventDefault();
            if (await uname.run(() => authApi.changeUsername(username), { en: 'Username changed.', hi: 'यूज़रनेम बदला गया।' })) setUser((u) => ({ ...u, username }));
          }}
        >
          <input
            className="input"
            value={username}
            maxLength={30}
            onChange={(e) => {
              setUsername(e.target.value.trim());
              setAvailable(null);
            }}
            aria-label={t({ en: 'Username', hi: 'यूज़रनेम' })}
          />
          <button type="button" className="btn btn-ghost btn-sm" onClick={checkName} disabled={!username}>
            {t({ en: 'Check', hi: 'जाँचें' })}
          </button>
          <button className="btn btn-primary btn-sm" disabled={uname.busy || !username || available === false}>
            {t({ en: 'Change', hi: 'बदलें' })}
          </button>
        </form>
        {available !== null && (
          <p className={available ? styles.ok : 'error-text'}>{available ? t({ en: 'Available', hi: 'उपलब्ध है' }) : t({ en: 'Already taken', hi: 'पहले से लिया गया' })}</p>
        )}
        <Msg msg={uname.msg} />
      </Box>

      <Box title={t({ en: 'Preferences', hi: 'प्राथमिकताएँ' })}>
        <Loadable state={prefs}>
          <div className={styles.grid}>
            <label>
              {t({ en: 'Language', hi: 'भाषा' })}
              <select className="input" value={p.language || lang} onChange={(e) => updatePref({ language: e.target.value })}>
                <option value="hi">हिंदी</option>
                <option value="en">English</option>
              </select>
            </label>
            <label>
              {t({ en: 'Panchang city', hi: 'पंचांग शहर' })}
              <select className="input" value={p.cityId || 'delhi'} onChange={(e) => updatePref({ cityId: e.target.value })}>
                {CITIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {t(c.name)}
                  </option>
                ))}
              </select>
            </label>
            <label className={`${styles.full} ${styles.check}`}>
              <input type="checkbox" checked={Boolean(p.manobalSync)} onChange={(e) => updatePref({ manobalSync: e.target.checked })} />
              <span>
                {t({
                  en: 'Sync my Manobal (wellbeing) notes to my account, encrypted. When off, they stay only on this device.',
                  hi: 'मेरे मनोबल (मानसिक स्वास्थ्य) नोट्स को एन्क्रिप्ट करके खाते में सिंक करें। बंद होने पर वे केवल इसी डिवाइस पर रहते हैं।',
                })}
              </span>
            </label>
          </div>
        </Loadable>
        <Msg msg={prefAct.msg} />
      </Box>
    </>
  );
}

/* ---------------- security ---------------- */

function SecurityTab() {
  const { t, lang } = useLang();
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [pw, setPw] = useState({ current: '', next: '' });
  const pwAct = useAction();
  const logins = useLoad(() => accountApi.listLogins(), []);
  const loginAct = useAction();
  const [page, setPage] = useState(1);
  const sessions = useLoad(() => authApi.listSessions({ page, limit: 10 }), [page]);
  const sessAct = useAction();
  const importAct = useAction();
  const [confirmText, setConfirmText] = useState('');
  const delAct = useAction();

  return (
    <>
      {user.email && (
        <Box title={t({ en: 'Change password', hi: 'पासवर्ड बदलें' })}>
          <form
            className={styles.stack}
            onSubmit={async (e) => {
              e.preventDefault();
              if (!isStrongPassword(pw.next)) {
                pwAct.setMsg({ ok: false, text: { en: 'Choose a password that meets all the rules.', hi: 'ऐसा पासवर्ड चुनें जो सभी नियमों को पूरा करे।' } });
                return;
              }
              if (await pwAct.run(() => authApi.updatePassword({ email: user.email, currentPassword: pw.current, newPassword: pw.next }), { en: 'Password changed.', hi: 'पासवर्ड बदला गया।' }))
                setPw({ current: '', next: '' });
            }}
          >
            <label htmlFor="acc-cur">{t({ en: 'Current password (leave empty if you never set one)', hi: 'वर्तमान पासवर्ड (कभी सेट नहीं किया तो खाली छोड़ें)' })}</label>
            <PasswordInput id="acc-cur" value={pw.current} onChange={(v) => setPw((s) => ({ ...s, current: v }))} autoComplete="current-password" />
            <label htmlFor="acc-new">{t({ en: 'New password', hi: 'नया पासवर्ड' })}</label>
            <PasswordInput id="acc-new" value={pw.next} onChange={(v) => setPw((s) => ({ ...s, next: v }))} autoComplete="new-password" describedBy="acc-rules" />
            <PasswordStrength password={pw.next} id="acc-rules" />
            <div>
              <button className="btn btn-primary" disabled={pwAct.busy}>
                {t({ en: 'Update password', hi: 'पासवर्ड अपडेट करें' })}
              </button>
            </div>
            <Msg msg={pwAct.msg} />
          </form>
        </Box>
      )}

      <Box title={t({ en: 'Linked sign-in methods', hi: 'जुड़ी साइन-इन विधियाँ' })}>
        <Loadable state={logins} empty={{ en: 'No linked methods.', hi: 'कोई विधि नहीं जुड़ी।' }}>
          <ul className={styles.rows}>
            {logins.list.map((l) => (
              <li key={l.method + (l.identifier || '')}>
                <div>
                  <b className={styles.cap}>{l.method}</b> <span className="muted">{l.identifier}</span>
                  {l.linkedAt && <small className="muted"> · {fmtDate(l.linkedAt, lang)}</small>}
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  disabled={loginAct.busy || logins.list.length < 2}
                  onClick={async () => {
                    if (confirm(t({ en: `Unlink ${l.method}?`, hi: `${l.method} हटाएँ?` })) && (await loginAct.run(() => accountApi.unlinkLogin(l.method)))) logins.reload();
                  }}
                >
                  {t({ en: 'Unlink', hi: 'हटाएँ' })}
                </button>
              </li>
            ))}
          </ul>
        </Loadable>
        <Msg msg={loginAct.msg} />
      </Box>

      <Box
        title={t({ en: 'Active sessions', hi: 'सक्रिय सत्र' })}
        actions={
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={sessAct.busy}
            onClick={async () => {
              if (await sessAct.run(() => authApi.endOtherSessions(), { en: 'Signed out of all other devices.', hi: 'अन्य सभी डिवाइस से साइन आउट किया गया।' })) sessions.reload();
            }}
          >
            {t({ en: 'Sign out other devices', hi: 'अन्य डिवाइस से साइन आउट' })}
          </button>
        }
      >
        <Loadable state={sessions} empty={{ en: 'No sessions.', hi: 'कोई सत्र नहीं।' }}>
          <ul className={styles.rows}>
            {sessions.list.map((s) => (
              <li key={s.id}>
                <div>
                  <b>{s.userAgent || s.device || t({ en: 'Device', hi: 'डिवाइस' })}</b> {s.current || s.isCurrent ? <Status value="current" /> : null}
                  <br />
                  <small className="muted">
                    {s.ip} {s.lastUsedAt || s.createdAt ? `· ${fmtDate(s.lastUsedAt || s.createdAt, lang)}` : ''}
                  </small>
                </div>
                {!(s.current || s.isCurrent) && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={sessAct.busy}
                    onClick={async () => {
                      if (await sessAct.run(() => authApi.endSession(s.id || s.sessionId))) sessions.reload();
                    }}
                  >
                    {t({ en: 'End', hi: 'समाप्त करें' })}
                  </button>
                )}
              </li>
            ))}
          </ul>
          <div className={styles.pager}>
            <button type="button" className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage((n) => n - 1)}>
              ←
            </button>
            <span>{page}</span>
            <button type="button" className="btn btn-ghost btn-sm" disabled={sessions.list.length < 10} onClick={() => setPage((n) => n + 1)}>
              →
            </button>
          </div>
        </Loadable>
        <Msg msg={sessAct.msg} />
      </Box>

      <Box title={t({ en: 'Data saved in this browser', hi: 'इस ब्राउज़र में सहेजा डेटा' })}>
        <p className="muted">
          {t({
            en: 'Copy language, city, course progress, vastu answers and samagri checklists saved on this device into your account.',
            hi: 'इस डिवाइस पर सहेजी भाषा, शहर, कोर्स प्रगति, वास्तु उत्तर और सामग्री सूची को अपने खाते में जोड़ें।',
          })}
        </p>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={importAct.busy}
          onClick={async () => {
            const { collectLocalData } = await import('@/lib/auth');
            await importAct.run(() => dataApi.importLocal(collectLocalData()), { en: 'Imported.', hi: 'जोड़ दिया गया।' });
          }}
        >
          {t({ en: 'Import from this device', hi: 'इस डिवाइस से जोड़ें' })}
        </button>
        <Msg msg={importAct.msg} />
      </Box>

      <Box title={t({ en: 'Delete account', hi: 'खाता हटाएँ' })}>
        <p className="muted">
          {t({
            en: 'This permanently deletes your account and personal data. It cannot be undone, and is not possible while an order or booking is in progress.',
            hi: 'इससे आपका खाता और व्यक्तिगत डेटा स्थायी रूप से हट जाएगा। इसे पूर्ववत नहीं किया जा सकता, और चल रहे ऑर्डर या बुकिंग के दौरान यह संभव नहीं है।',
          })}
        </p>
        <div className={styles.inline}>
          <input className="input" placeholder="DELETE" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} aria-label={t({ en: 'Type DELETE to confirm', hi: 'पुष्टि हेतु DELETE लिखें' })} />
          <button
            type="button"
            className={`btn ${styles.danger}`}
            disabled={confirmText !== 'DELETE' || delAct.busy}
            onClick={async () => {
              if (await delAct.run(() => accountApi.deleteAccount())) {
                await signOut();
                router.push('/');
              }
            }}
          >
            {t({ en: 'Delete my account', hi: 'मेरा खाता हटाएँ' })}
          </button>
        </div>
        <Msg msg={delAct.msg} />
      </Box>
    </>
  );
}

/* ---------------- bookings & orders ---------------- */

function BookingsTab() {
  const { t, lang } = useLang();
  const bookings = useLoad(() => consultApi.listMyBookings(), []);
  const act = useAction();
  const [dates, setDates] = useState({});
  const [open, setOpen] = useState(null);
  const today = new Date().toISOString().slice(0, 10);

  const showDetail = async (id) => {
    setOpen({ id, loading: true });
    try {
      const { data } = await consultApi.getBooking(id);
      setOpen({ id, data });
    } catch (err) {
      setOpen({ id, error: authErrorMessage(err) });
    }
  };

  return (
    <Box title={t({ en: 'My consultations', hi: 'मेरे परामर्श' })} actions={<Link href="/contact" className="btn btn-primary btn-sm">{t({ en: 'Book new', hi: 'नई बुकिंग' })}</Link>}>
      <Loadable state={bookings} empty={{ en: 'No bookings yet.', hi: 'अभी कोई बुकिंग नहीं।' }}>
        <ul className={styles.rows}>
          {bookings.list.map((b) => {
            const id = b.bookingNo || b.id;
            const active = !['cancelled', 'completed', 'no_show'].includes(b.status);
            return (
              <li key={id} className={styles.col}>
                <div className={styles.rowTop}>
                  <div>
                    <b>#{id}</b> <Status value={b.status} /> <Status value={b.paymentStatus} />
                    <br />
                    <small className="muted">
                      {b.planName ? t(bi(b.planName)) : b.plan} · {b.mode} · {t({ en: 'Preferred', hi: 'पसंदीदा' })} {fmtDate(b.preferredDate, lang)}
                      {b.scheduledAt && ` · ${t({ en: 'Scheduled', hi: 'निर्धारित' })} ${new Date(b.scheduledAt.replace(' ', 'T')).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN')}`}
                      {b.price != null && ` · ${rupees(b.price)}`}
                    </small>
                  </div>
                  <button type="button" className={styles.link} onClick={() => (open?.id === id ? setOpen(null) : showDetail(id))}>
                    {open?.id === id ? t({ en: 'Hide', hi: 'छिपाएँ' }) : t({ en: 'Details', hi: 'विवरण' })}
                  </button>
                </div>
                {open?.id === id && (
                  <div className={styles.detail}>
                    {open.loading ? t({ en: 'Loading…', hi: 'लोड हो रहा है…' }) : open.error ? <span className="error-text">{t(open.error)}</span> : <Details data={open.data} />}
                  </div>
                )}
                {active && (
                  <div className={styles.inline}>
                    <input
                      type="date"
                      className="input"
                      min={today}
                      value={dates[id] || ''}
                      onChange={(e) => setDates((d) => ({ ...d, [id]: e.target.value }))}
                      aria-label={t({ en: 'New date', hi: 'नई तिथि' })}
                    />
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={!dates[id] || act.busy}
                      onClick={async () => {
                        if (await act.run(() => consultApi.rescheduleBooking(id, dates[id]), { en: 'Reschedule requested.', hi: 'पुनर्निर्धारण का अनुरोध भेजा गया।' })) bookings.reload();
                      }}
                    >
                      {t({ en: 'Reschedule', hi: 'तिथि बदलें' })}
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${styles.danger}`}
                      disabled={act.busy}
                      onClick={async () => {
                        if (confirm(t({ en: 'Cancel this booking?', hi: 'यह बुकिंग रद्द करें?' })) && (await act.run(() => consultApi.cancelBooking(id)))) bookings.reload();
                      }}
                    >
                      {t({ en: 'Cancel', hi: 'रद्द करें' })}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Loadable>
      <Msg msg={act.msg} />
    </Box>
  );
}

function OrdersTab() {
  const { t, lang } = useLang();
  const orders = useLoad(() => shopApi.listMyOrders(), []);
  const act = useAction();
  return (
    <Box title={t({ en: 'My gemstone orders', hi: 'मेरे रत्न ऑर्डर' })} actions={<Link href="/ratna-shop/orders" className="btn btn-ghost btn-sm">{t({ en: 'Track an order', hi: 'ऑर्डर ट्रैक करें' })}</Link>}>
      <Loadable state={orders} empty={{ en: 'No orders yet.', hi: 'अभी कोई ऑर्डर नहीं।' }}>
        <ul className={styles.rows}>
          {orders.list.map((o) => {
            const no = o.orderNo || o.id;
            const total = o.totals?.total ?? o.total;
            return (
              <li key={no}>
                <div>
                  <Link href={`/ratna-shop/orders?order=${encodeURIComponent(no)}`}>
                    <b>#{no}</b>
                  </Link>{' '}
                  <Status value={o.status} /> <Status value={o.paymentStatus} />
                  <br />
                  <small className="muted">
                    {fmtDate(o.createdAt, lang)} · {rupees(total)} {o.trackingNo && `· ${o.courier || ''} ${o.trackingNo}`}
                  </small>
                </div>
                {['placed', 'confirmed'].includes(o.status) && (
                  <button
                    type="button"
                    className={`btn btn-sm ${styles.danger}`}
                    disabled={act.busy}
                    onClick={async () => {
                      if (confirm(t({ en: `Cancel order ${no}?`, hi: `ऑर्डर ${no} रद्द करें?` })) && (await act.run(() => shopApi.cancelOrder(no)))) orders.reload();
                    }}
                  >
                    {t({ en: 'Cancel', hi: 'रद्द करें' })}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </Loadable>
      <Msg msg={act.msg} />
    </Box>
  );
}

/* ---------------- kundlis ---------------- */

function KundlisTab() {
  const { t, lang } = useLang();
  const kundlis = useLoad(() => dataApi.listKundlis(), []);
  const act = useAction();
  const [editing, setEditing] = useState(null);

  return (
    <Box title={t({ en: 'Saved kundlis', hi: 'सहेजी कुंडलियाँ' })} actions={<Link href="/birth-chart" className="btn btn-primary btn-sm">{t({ en: 'New kundli', hi: 'नई कुंडली' })}</Link>}>
      <Loadable state={kundlis} empty={{ en: 'No saved kundlis. Make one on the Birth Chart page and press Save.', hi: 'कोई सहेजी कुंडली नहीं। जन्म कुंडली पेज पर बनाकर सहेजें।' }}>
        <ul className={styles.rows}>
          {kundlis.list.map((k) => (
            <li key={k.id}>
              <div>
                {editing?.id === k.id ? (
                  <form
                    className={styles.inline}
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (await act.run(() => dataApi.updateKundli(k.id, { label: editing.label }))) {
                        setEditing(null);
                        kundlis.reload();
                      }
                    }}
                  >
                    <input className="input" autoFocus value={editing.label} maxLength={40} onChange={(e) => setEditing({ ...editing, label: e.target.value })} />
                    <button className="btn btn-primary btn-sm">{t({ en: 'Save', hi: 'सहेजें' })}</button>
                  </form>
                ) : (
                  <>
                    <b>{k.label || k.name}</b> {k.isPrimary && <Status value="primary" />}
                    <br />
                    <small className="muted">
                      {k.name} · {fmtDate(k.date || k.birthDate, lang)} {k.time || k.birthTime} · {t(bi(k.place?.name || k.placeName))}
                      {k.summary?.lagna && ` · ${k.summary.lagna}`}
                    </small>
                  </>
                )}
              </div>
              <div className={styles.actions}>
                <Link href={`/birth-chart?kundli=${encodeURIComponent(k.id)}`} className="btn btn-ghost btn-sm">
                  {t({ en: 'Open', hi: 'खोलें' })}
                </Link>
                <button type="button" className={styles.link} onClick={() => setEditing({ id: k.id, label: k.label || '' })}>
                  {t({ en: 'Rename', hi: 'नाम बदलें' })}
                </button>
                {!k.isPrimary && (
                  <button
                    type="button"
                    className={styles.link}
                    onClick={async () => {
                      if (await act.run(() => dataApi.updateKundli(k.id, { isPrimary: true }))) kundlis.reload();
                    }}
                  >
                    {t({ en: 'Make primary', hi: 'मुख्य बनाएँ' })}
                  </button>
                )}
                <button
                  type="button"
                  className={`${styles.link} ${styles.dangerText}`}
                  onClick={async () => {
                    if (confirm(t({ en: 'Delete this kundli?', hi: 'यह कुंडली हटाएँ?' })) && (await act.run(() => dataApi.deleteKundli(k.id)))) kundlis.reload();
                  }}
                >
                  {t({ en: 'Delete', hi: 'हटाएँ' })}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </Loadable>
      <Msg msg={act.msg} />
    </Box>
  );
}

/* ---------------- saved results ---------------- */

/** Generic saved list with delete (and optional rename). */
function SavedList({ title, load, remove, rename, render, empty, href, hrefLabel }) {
  const { t } = useLang();
  const state = useLoad(load, []);
  const act = useAction();
  return (
    <Box title={t(title)} actions={href && <Link href={href} className="btn btn-ghost btn-sm">{t(hrefLabel)}</Link>}>
      <Loadable state={state} empty={empty}>
        <ul className={styles.rows}>
          {state.list.map((row) => (
            <li key={row.id}>
              <div>{render(row)}</div>
              <div className={styles.actions}>
                {rename && (
                  <button
                    type="button"
                    className={styles.link}
                    onClick={async () => {
                      const label = prompt(t({ en: 'New name', hi: 'नया नाम' }), row.label || '');
                      if (label && (await act.run(() => rename(row.id, label)))) state.reload();
                    }}
                  >
                    {t({ en: 'Rename', hi: 'नाम बदलें' })}
                  </button>
                )}
                {remove && (
                  <button
                    type="button"
                    className={`${styles.link} ${styles.dangerText}`}
                    onClick={async () => {
                      if (confirm(t({ en: 'Delete?', hi: 'हटाएँ?' })) && (await act.run(() => remove(row.id)))) state.reload();
                    }}
                  >
                    {t({ en: 'Delete', hi: 'हटाएँ' })}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Loadable>
      <Msg msg={act.msg} />
    </Box>
  );
}

function SavedTab() {
  const { t, lang } = useLang();
  const progress = useLoad(() => dataApi.getLessonProgress(), []);
  const samagri = useLoad(() => dataApi.listSamagri(), []);
  const act = useAction();
  const done = progress.list.map((x) => (typeof x === 'string' ? x : x.slug || x.lessonSlug)).filter(Boolean);

  return (
    <>
      <SavedList
        title={{ en: 'Kundli Milan matches', hi: 'कुंडली मिलान' }}
        load={() => dataApi.listMilans()}
        remove={dataApi.deleteMilan}
        href="/kundli-milan"
        hrefLabel={{ en: 'New match', hi: 'नया मिलान' }}
        empty={{ en: 'No saved matches.', hi: 'कोई सहेजा मिलान नहीं।' }}
        render={(m) => (
          <>
            <b>
              {m.boy?.name} ♥ {m.girl?.name}
            </b>{' '}
            <Status value={m.verdict} />
            <br />
            <small className="muted">
              {m.total}/36 · {fmtDate(m.createdAt, lang)}
            </small>
          </>
        )}
      />
      <SavedList
        title={{ en: 'Vastu self-checks', hi: 'वास्तु जाँच' }}
        load={() => dataApi.listVastu()}
        remove={dataApi.deleteVastu}
        rename={(id, label) => dataApi.updateVastu(id, { label })}
        href="/vastu"
        hrefLabel={{ en: 'New check', hi: 'नई जाँच' }}
        empty={{ en: 'No saved vastu checks.', hi: 'कोई सहेजी वास्तु जाँच नहीं।' }}
        render={(v) => (
          <>
            <b>{v.label}</b> <Status value={v.gradeTone} />
            <br />
            <small className="muted">
              {v.pct}% · {fmtDate(v.createdAt, lang)}
            </small>
          </>
        )}
      />
      <SavedList
        title={{ en: 'Prashna history', hi: 'प्रश्न इतिहास' }}
        load={() => dataApi.listPrashnaHistory()}
        remove={dataApi.deletePrashna}
        href="/prashna"
        hrefLabel={{ en: 'Ask a question', hi: 'प्रश्न पूछें' }}
        empty={{ en: 'No saved questions.', hi: 'कोई सहेजा प्रश्न नहीं।' }}
        render={(p) => (
          <>
            <b>{p.question}</b> <Status value={p.verdict} />
            <br />
            <small className="muted">
              {p.method} · {p.category} · {fmtDate(p.createdAt, lang)}
            </small>
          </>
        )}
      />
      <SavedList
        title={{ en: 'Tarot readings', hi: 'टैरो रीडिंग' }}
        load={() => dataApi.listTarotReadings()}
        remove={dataApi.deleteTarotReading}
        href="/tarot"
        hrefLabel={{ en: 'Draw cards', hi: 'कार्ड निकालें' }}
        empty={{ en: 'No saved readings.', hi: 'कोई सहेजी रीडिंग नहीं।' }}
        render={(r) => (
          <>
            <b>{r.question || t({ en: 'Reading', hi: 'रीडिंग' })}</b>
            <br />
            <small className="muted">
              {(r.cards || []).map((c) => `${c.name}${c.isReversed ? ' ⟲' : ''}`).join(' · ')} · {fmtDate(r.drawnAt || r.createdAt, lang)}
            </small>
          </>
        )}
      />
      <Box
        title={t({ en: 'Jyotish course progress', hi: 'ज्योतिष कोर्स प्रगति' })}
        actions={
          done.length > 0 && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={async () => {
                if (confirm(t({ en: 'Reset course progress?', hi: 'कोर्स प्रगति रीसेट करें?' })) && (await act.run(() => dataApi.resetLessonProgress()))) progress.reload();
              }}
            >
              {t({ en: 'Reset', hi: 'रीसेट' })}
            </button>
          )
        }
      >
        <Loadable state={progress}>
          <p>
            {t({ en: `${done.length} lesson(s) completed.`, hi: `${done.length} पाठ पूरे।` })}{' '}
            <Link href="/jyotish-seekhen">{t({ en: 'Continue learning →', hi: 'सीखना जारी रखें →' })}</Link>
          </p>
        </Loadable>
        <Msg msg={act.msg} />
      </Box>
      <Box title={t({ en: 'Pooja samagri checklists', hi: 'पूजा सामग्री सूचियाँ' })}>
        <Loadable state={samagri} empty={{ en: 'No saved checklists.', hi: 'कोई सहेजी सूची नहीं।' }}>
          <ul className={styles.rows}>
            {samagri.list.map((s) => (
              <li key={s.poojaSlug || s.id}>
                <Link href={`/karmkand/pooja-paddhati/${s.poojaSlug}`}>{s.poojaSlug}</Link>
                <small className="muted">
                  {Object.values(s.checked || {}).filter(Boolean).length} {t({ en: 'items ticked', hi: 'वस्तुएँ चिह्नित' })}
                </small>
              </li>
            ))}
          </ul>
        </Loadable>
      </Box>
    </>
  );
}

/* ---------------- AI readings ---------------- */

function Details({ data }) {
  if (!data || typeof data !== 'object') return <span>{String(data ?? '')}</span>;
  return <pre className={styles.pre}>{JSON.stringify(data, null, 2)}</pre>;
}

function ReadingsTab() {
  const { t, lang } = useLang();
  const [type, setType] = useState('palm');
  const readings = useLoad(() => dataApi.listReadings(type), [type]);
  const [open, setOpen] = useState(null);

  const show = async (id) => {
    if (open?.id === id) return setOpen(null);
    setOpen({ id, loading: true });
    try {
      const { data } = await dataApi.getReading(id);
      setOpen({ id, data });
    } catch (err) {
      setOpen({ id, error: authErrorMessage(err) });
    }
  };

  const summaryOf = (r) => {
    const res = r.result || r.report || r.answer || {};
    return t(res.summary || res.answer || { en: '', hi: '' });
  };

  return (
    <Box
      title={t({ en: 'AI palm readings', hi: 'AI हस्तरेखा रीडिंग' })}
      actions={
        <select className="input" value={type} onChange={(e) => setType(e.target.value)} aria-label={t({ en: 'Type', hi: 'प्रकार' })}>
          <option value="palm">{t({ en: 'Palmistry', hi: 'हस्तरेखा' })}</option>
          <option value="prashna">{t({ en: 'Hast-Rekha Prashna', hi: 'हस्तरेखा प्रश्न' })}</option>
        </select>
      }
    >
      <Loadable state={readings} empty={{ en: 'No readings yet.', hi: 'अभी कोई रीडिंग नहीं।' }}>
        <ul className={styles.rows}>
          {readings.list.map((r) => (
            <li key={r.id} className={styles.col}>
              <div className={styles.rowTop}>
                <div>
                  <b>{r.input?.question || r.input?.name || (type === 'palm' ? t({ en: 'Palm reading', hi: 'हस्तरेखा रीडिंग' }) : t({ en: 'Question', hi: 'प्रश्न' }))}</b> <Status value={r.status} />
                  <br />
                  <small className="muted">
                    {fmtDate(r.createdAt, lang)} {summaryOf(r) && `· ${String(summaryOf(r)).slice(0, 120)}…`}
                  </small>
                </div>
                <button type="button" className={styles.link} onClick={() => show(r.id)}>
                  {open?.id === r.id ? t({ en: 'Hide', hi: 'छिपाएँ' }) : t({ en: 'View', hi: 'देखें' })}
                </button>
              </div>
              {open?.id === r.id && (
                <div className={styles.detail}>
                  {open.loading ? t({ en: 'Loading…', hi: 'लोड हो रहा है…' }) : open.error ? <span className="error-text">{t(open.error)}</span> : <Details data={open.data?.result || open.data} />}
                </div>
              )}
            </li>
          ))}
        </ul>
      </Loadable>
      <p className="muted">
        <Link href={type === 'palm' ? '/palmistry' : '/prashna/hast-rekha'}>{t({ en: 'Get a new reading →', hi: 'नई रीडिंग लें →' })}</Link>
      </p>
    </Box>
  );
}

/* ---------------- following ---------------- */

function FollowingTab() {
  const { t } = useLang();
  const follows = useLoad(() => consultApi.listFollowedAstrologers(), []);
  const act = useAction();
  return (
    <Box title={t({ en: 'Astrologers I follow', hi: 'जिन ज्योतिषियों को मैं फ़ॉलो करता/करती हूँ' })} actions={<Link href="/astrologers" className="btn btn-ghost btn-sm">{t({ en: 'Find astrologers', hi: 'ज्योतिषी खोजें' })}</Link>}>
      <Loadable state={follows} empty={{ en: 'You are not following anyone yet.', hi: 'आप अभी किसी को फ़ॉलो नहीं कर रहे।' }}>
        <ul className={styles.rows}>
          {follows.list.map((f) => {
            const a = f.astrologer || f;
            const id = f.astrologerId || a.id;
            return (
              <li key={id}>
                <div>
                  <b>{t(bi(a.name || a.nameEn))}</b>
                  <br />
                  <small className="muted">{t(bi(a.title || a.titleEn))}</small>
                </div>
                <div className={styles.actions}>
                  <Link href={`/contact?astro=${encodeURIComponent(id)}`} className="btn btn-ghost btn-sm">
                    {t({ en: 'Book', hi: 'बुक करें' })}
                  </Link>
                  <button
                    type="button"
                    className={styles.link}
                    onClick={async () => {
                      if (await act.run(() => consultApi.unfollowAstrologer(id))) follows.reload();
                    }}
                  >
                    {t({ en: 'Unfollow', hi: 'अनफ़ॉलो' })}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </Loadable>
      <Msg msg={act.msg} />
    </Box>
  );
}

/* ---------------- page ---------------- */

const PANELS = { profile: ProfileTab, security: SecurityTab, bookings: BookingsTab, orders: OrdersTab, kundlis: KundlisTab, saved: SavedTab, readings: ReadingsTab, following: FollowingTab };

export default function AccountClient({ initialTab = 'profile' }) {
  const { t } = useLang();
  const { user, ready, openSignIn, signOut } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState(initialTab);

  useEffect(() => setTab(initialTab), [initialTab]);

  const choose = (key) => {
    setTab(key);
    router.replace(`/account?tab=${key}`, { scroll: false });
  };

  if (!ready) {
    return (
      <section className={`${styles.wrap} page-top`}>
        <div className="container">
          <p className="muted">{t({ en: 'Loading…', hi: 'लोड हो रहा है…' })}</p>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className={`${styles.wrap} page-top`}>
        <div className={`container ${styles.signedOut}`}>
          <h1>{t({ en: 'My account', hi: 'मेरा खाता' })}</h1>
          <p className="muted">{t({ en: 'Sign in to see your bookings, orders and saved kundlis.', hi: 'अपनी बुकिंग, ऑर्डर और सहेजी कुंडलियाँ देखने के लिए साइन इन करें।' })}</p>
          <button type="button" className="btn btn-primary btn-lg" onClick={() => openSignIn()}>
            {t({ en: 'Sign in', hi: 'साइन इन करें' })}
          </button>
        </div>
      </section>
    );
  }

  const Panel = PANELS[tab] || ProfileTab;

  return (
    <section className={`${styles.wrap} page-top`}>
      <div className="container">
        <header className={styles.head}>
          <Avatar user={user} size={56} />
          <div>
            <h1>{displayName(user) || t({ en: 'My account', hi: 'मेरा खाता' })}</h1>
            <p className="muted">{user.email || (user.phone ? `+91 ${user.phone}` : '')}</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={async () => { await signOut(); router.push('/'); }}>
            {t({ en: 'Sign out', hi: 'साइन आउट' })}
          </button>
        </header>
        <div className={styles.layout}>
          <nav className={styles.tabs} aria-label={t({ en: 'Account sections', hi: 'खाता अनुभाग' })}>
            {TABS.map((x) => (
              <button key={x.key} type="button" className={tab === x.key ? styles.tabOn : ''} aria-current={tab === x.key ? 'page' : undefined} onClick={() => choose(x.key)}>
                {t(x.label)}
              </button>
            ))}
            {user.role === 'admin' && (
              <Link href="/admin" className={styles.adminLink}>
                {t({ en: 'Admin panel →', hi: 'एडमिन पैनल →' })}
              </Link>
            )}
          </nav>
          <div className={styles.panel}>
            <Panel key={tab} />
          </div>
        </div>
      </div>
    </section>
  );
}
