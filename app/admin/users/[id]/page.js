'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { asList } from '@/lib/api';
import * as admin from '@/lib/services/admin';
import { useAction, Status, Drawer, RecordForm, DataTable, JsonView, cellText, errText } from '@/components/admin/kit';
import { UserAvatar, RoleBadge, StatusBadge } from '@/components/admin/UserBits';
import { useAuth } from '@/lib/auth';
import { isSuperAdmin, canManageAdmins } from '@/lib/adminRoles';
import {
  normalizeAdminUser,
  recallUser,
  rememberUser,
  belongsTo,
  parseMaybeJson,
  fmtDate,
  fmtDateTime,
  timeAgo,
  rupees,
  ROLES,
  ACCESS_KEYS,
} from '@/components/admin/userModel';
import s from '../../admin.module.css';
import u from '../users.module.css';

const HIDDEN = /password|secret|token|otp|hash/i;
const pick = (row, ...keys) => {
  for (const k of keys) if (row?.[k] !== undefined && row?.[k] !== null && row?.[k] !== '') return row[k];
  return null;
};
const idStr = (v) => (v == null ? '' : String(v));
const settle = (p) => p.then((r) => ({ ok: true, rows: asList(r?.data), data: r?.data })).catch((error) => ({ ok: false, error, rows: [] }));

/** Runs list(q) for each non-empty query and merges rows by key, so email and phone matches both count. */
async function searchMerged(list, queries, keyOf) {
  const qs = [...new Set(queries.filter(Boolean))];
  if (!qs.length) qs.push('');
  const results = await Promise.all(qs.map((q) => settle(list(q))));
  const failed = results.find((r) => !r.ok);
  const map = new Map();
  for (const r of results) for (const row of r.rows) map.set(keyOf(row), row);
  return { ok: !failed || map.size > 0, error: failed?.error, rows: [...map.values()] };
}

/* ---------------- small views ---------------- */

function Field({ label, children }) {
  return (
    <div className={u.kv}>
      <dt>{label}</dt>
      <dd>{children ?? '—'}</dd>
    </div>
  );
}

function Yes({ v, yes = 'Yes', no = 'No' }) {
  if (v === null || v === undefined) return '—';
  return <span className={v ? u.yes : u.no}>{v ? `✓ ${yes}` : `✗ ${no}`}</span>;
}

function Copy({ text }) {
  const [done, setDone] = useState(false);
  if (!text) return null;
  return (
    <button
      type="button"
      className={u.copy}
      onClick={(e) => {
        e.stopPropagation();
        navigator.clipboard?.writeText(String(text)).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1200);
        });
      }}
      title="Copy"
    >
      {done ? 'copied' : 'copy'}
    </button>
  );
}

function Section({ title, count, children, actions }) {
  return (
    <section className={u.card}>
      <header className={u.cardHead}>
        <h2>
          {title}
          {count != null && <span className={u.count}>{count}</span>}
        </h2>
        {actions}
      </header>
      {children}
    </section>
  );
}

function Related({ state, empty, children }) {
  if (!state) return <p className={s.loading}>Loading…</p>;
  if (!state.ok) return <p className="error-text">{errText(state.error)}</p>;
  if (!state.rows.length) return <p className="muted">{empty}</p>;
  return children(state.rows);
}

/* ---------------- tabs ---------------- */

function OverviewTab({ user }) {
  const raw = user.raw;
  const known = new Set();
  const all = Object.entries(raw).filter(([k]) => !HIDDEN.test(k));
  const providers = parseMaybeJson(user.providers);
  return (
    <>
      <div className={u.grid2}>
        <Section title="Identity">
          <dl className={u.dl}>
            <Field label="User ID">
              {user.id} <Copy text={user.id} />
            </Field>
            <Field label="Full name">{user.name || '—'}</Field>
            <Field label="Username">{user.username ? `@${user.username}` : '—'}</Field>
            <Field label="Role">
              <RoleBadge role={user.role} />
            </Field>
            <Field label="Status">
              <StatusBadge status={user.status} />
            </Field>
            <Field label="Gender">{user.gender || '—'}</Field>
            <Field label="Date of birth">{user.dob ? fmtDate(user.dob) : '—'}</Field>
          </dl>
        </Section>
        <Section title="Contact & verification">
          <dl className={u.dl}>
            <Field label="Email">
              {user.email ? (
                <>
                  <a href={`mailto:${user.email}`}>{user.email}</a> <Copy text={user.email} />
                </>
              ) : (
                '—'
              )}
            </Field>
            <Field label="Email verified">
              <Yes v={user.email ? user.emailVerified : null} />
              {pick(raw, 'email_verified_at') && <small className="muted"> {fmtDateTime(raw.email_verified_at)}</small>}
            </Field>
            <Field label="Phone">
              {user.phone ? (
                <>
                  <a href={`tel:${user.phone}`}>{user.phone}</a> <Copy text={user.phone} />{' '}
                  <a className={u.wa} href={`https://wa.me/${String(user.phone).replace(/\D/g, '').replace(/^(\d{10})$/, '91$1')}`} target="_blank" rel="noreferrer">
                    WhatsApp
                  </a>
                </>
              ) : (
                '—'
              )}
            </Field>
            <Field label="Phone verified">
              <Yes v={user.phone ? user.phoneVerified : null} />
              {pick(raw, 'phone_verified_at') && <small className="muted"> {fmtDateTime(raw.phone_verified_at)}</small>}
            </Field>
            <Field label="Has password">
              <Yes v={user.hasPassword} />
            </Field>
            <Field label="Sign-in methods">
              {Array.isArray(providers) ? providers.map((p) => (typeof p === 'string' ? p : p.method || p.provider)).join(', ') : providers && typeof providers === 'object' ? Object.keys(providers).join(', ') : '—'}
            </Field>
          </dl>
        </Section>
        <Section title="Location & preferences">
          <dl className={u.dl}>
            <Field label="City">{user.city || '—'}</Field>
            <Field label="State">{user.state || '—'}</Field>
            <Field label="Panchang city">{user.cityId || '—'}</Field>
            <Field label="Language">{user.language === 'hi' ? 'हिंदी (hi)' : user.language === 'en' ? 'English (en)' : user.language || '—'}</Field>
            <Field label="Manobal sync">
              <Yes v={user.manobalSync} yes="On" no="Off" />
            </Field>
            <Field label="Free consultation left">
              <Yes v={user.freeConsult} />
            </Field>
          </dl>
        </Section>
        <Section title="Activity">
          <dl className={u.dl}>
            <Field label="Joined">
              {fmtDateTime(user.createdAt)} {user.createdAt && <small className="muted">({timeAgo(user.createdAt)})</small>}
            </Field>
            <Field label="Last login">
              {fmtDateTime(user.lastLoginAt)} {user.lastLoginAt && <small className="muted">({timeAgo(user.lastLoginAt)})</small>}
            </Field>
            <Field label="Last login IP">{user.lastLoginIp || '—'}</Field>
            <Field label="Last updated">{fmtDateTime(user.updatedAt)}</Field>
            <Field label="Failed logins">{pick(raw, 'failed_logins', 'failed_login_attempts') ?? '—'}</Field>
            <Field label="Locked until">{pick(raw, 'locked_until') ? fmtDateTime(raw.locked_until) : '—'}</Field>
          </dl>
        </Section>
      </div>
      <Section title="Every field from the server" count={all.length}>
        <div className={s.tableWrap}>
          <table className={`${s.table} ${u.fieldsTable}`}>
            <tbody>
              {all.map(([k, v]) => {
                known.add(k);
                return (
                  <tr key={k}>
                    <th>{k}</th>
                    <td>{v !== null && typeof v === 'object' ? <code>{JSON.stringify(v)}</code> : cellText(v)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className={s.meta}>Password hashes, tokens and OTP fields are never shown.</p>
      </Section>
    </>
  );
}

const ORDER_STEPS = ['placed', 'confirmed', 'energising', 'shipped', 'delivered'];

function OrdersTab({ state }) {
  const [open, setOpen] = useState(null);
  return (
    <Section title="Gemstone orders" count={state?.rows.length}>
      <Related state={state} empty="This user has no orders.">
        {(rows) => (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((o) => {
                  const no = pick(o, 'order_no', 'orderNo', 'id');
                  const st = String(pick(o, 'status') || '');
                  return (
                    <tr key={no}>
                      <td>
                        <b>#{no}</b>
                      </td>
                      <td>{fmtDate(pick(o, 'created_at', 'createdAt'))}</td>
                      <td>{pick(o, 'item_count', 'items_count') ?? (Array.isArray(o.items || o.lines) ? (o.items || o.lines).length : '—')}</td>
                      <td>{rupees(pick(o, 'total', 'grand_total') ?? o.totals?.total)}</td>
                      <td>
                        {pick(o, 'payment_method', 'paymentMethod') || '—'} · <span className={u.badge}>{pick(o, 'payment_status', 'paymentStatus') || '—'}</span>
                      </td>
                      <td>
                        <span className={`${u.badge} ${st === 'cancelled' ? u.st_disabled : ORDER_STEPS.indexOf(st) >= 3 ? u.st_active : ''}`}>{st || '—'}</span>
                      </td>
                      <td className={s.actionsCell}>
                        <button type="button" className={s.linkBtn} onClick={() => setOpen(o)}>
                          View
                        </button>
                        <Link className={s.linkBtn} href="/admin/orders">
                          Manage
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Related>
      {open && (
        <Drawer title={`Order #${pick(open, 'order_no', 'orderNo', 'id')}`} onClose={() => setOpen(null)}>
          <JsonView value={open} />
        </Drawer>
      )}
    </Section>
  );
}

function BookingsTab({ state }) {
  const [open, setOpen] = useState(null);
  return (
    <Section title="Consultation bookings" count={state?.rows.length}>
      <Related state={state} empty="This user has no bookings.">
        {(rows) => (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>Plan / mode</th>
                  <th>Preferred</th>
                  <th>Scheduled</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => {
                  const id = pick(b, 'booking_no', 'bookingNo', 'id');
                  const st = String(pick(b, 'status') || '');
                  return (
                    <tr key={id}>
                      <td>
                        <b>#{id}</b>
                      </td>
                      <td>
                        {pick(b, 'plan_key', 'plan') || '—'} · {pick(b, 'mode') || '—'}
                      </td>
                      <td>{fmtDate(pick(b, 'preferred_date', 'preferredDate'))}</td>
                      <td>{pick(b, 'scheduled_at', 'scheduledAt') ? fmtDateTime(pick(b, 'scheduled_at', 'scheduledAt')) : '—'}</td>
                      <td>
                        {rupees(pick(b, 'price'))} <span className={u.badge}>{pick(b, 'payment_status', 'paymentStatus') || '—'}</span>
                      </td>
                      <td>
                        <span className={`${u.badge} ${st === 'cancelled' || st === 'no_show' ? u.st_disabled : st === 'completed' || st === 'confirmed' ? u.st_active : ''}`}>{st || '—'}</span>
                      </td>
                      <td className={s.actionsCell}>
                        <button type="button" className={s.linkBtn} onClick={() => setOpen(b)}>
                          View
                        </button>
                        <Link className={s.linkBtn} href="/admin/bookings">
                          Manage
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Related>
      {open && (
        <Drawer title={`Booking #${pick(open, 'booking_no', 'bookingNo', 'id')}`} onClose={() => setOpen(null)}>
          <JsonView value={open} />
        </Drawer>
      )}
    </Section>
  );
}

function GenericTab({ title, state, empty, prefer }) {
  return (
    <Section title={title} count={state?.rows.length}>
      <Related state={state} empty={empty}>
        {(rows) => <DataTable data={rows} prefer={prefer} />}
      </Related>
    </Section>
  );
}

function PanditTab({ state, reload }) {
  const act = useAction();
  return (
    <Section title="Pandit Sangh profile">
      <Related state={state} empty="This user has not created a Pandit Sangh profile.">
        {(rows) =>
          rows.map((p) => {
            const verified = p.verified === true || p.verified === 1 || p.verified === '1';
            return (
              <div key={p.id} className={u.pandit}>
                <dl className={u.dl}>
                  <Field label="Pandit ID">{p.id}</Field>
                  <Field label="Name">
                    {p.name} {p.name_hi && `· ${p.name_hi}`}
                  </Field>
                  <Field label="Headline">{p.headline || '—'}</Field>
                  <Field label="City">{[p.city, p.state].filter(Boolean).join(', ') || '—'}</Field>
                  <Field label="Experience">{p.experience != null ? `${p.experience} yrs` : '—'}</Field>
                  <Field label="Specialities">{cellText(parseMaybeJson(p.specialities))}</Field>
                  <Field label="Languages">{cellText(parseMaybeJson(p.languages))}</Field>
                  <Field label="UPI">{p.upi || '—'}</Field>
                  <Field label="Rating">{p.rating != null ? `${p.rating} (${p.reviews ?? 0} reviews)` : '—'}</Field>
                  <Field label="Verified">
                    <Yes v={verified} />
                  </Field>
                </dl>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  disabled={act.busy}
                  onClick={async () => {
                    if (await act.run(() => admin.verifyPandit(p.id, !verified), verified ? 'Verification removed.' : 'Pandit verified.')) reload();
                  }}
                >
                  {verified ? 'Remove verification' : 'Verify pandit'}
                </button>
                <Status error={act.error} msg={act.msg} />
              </div>
            );
          })
        }
      </Related>
    </Section>
  );
}

function AccessTab({ user, me, onSaved }) {
  const boss = canManageAdmins(me);
  if (isSuperAdmin(user)) {
    return (
      <Section title="Role & admin access">
        <p>
          <RoleBadge role="main admin" /> This is the main admin account. It has full access to every section and its role cannot be changed here.
        </p>
      </Section>
    );
  }
  const [role, setRole] = useState(user.role);
  const initial = typeof user.access === 'object' && user.access ? user.access : {};
  const [access, setAccess] = useState(initial);
  const [json, setJson] = useState(JSON.stringify(initial, null, 2));
  const act = useAction();

  const toggle = (k) => {
    const next = { ...access, [k]: !access[k] };
    setAccess(next);
    setJson(JSON.stringify(next, null, 2));
  };

  return (
    <Section title="Role & admin access">
      <div className={u.grid2}>
        <div>
          <label className={s.field}>
            <span>Role</span>
            <select className="input" value={role} onChange={(e) => setRole(e.target.value)} disabled={!boss && user.role === 'admin'}>
              {ROLES.filter((r) => boss || r !== 'admin' || user.role === 'admin').map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <p className={s.meta}>
            {!boss && <><b>Only the main admin can make or remove admins.</b> </>}
            <b>admin</b> can open this panel; <b>pandit</b> and <b>astrologer</b> are set automatically by their profiles but can be changed here.
          </p>
          <p className={u.subhead}>Admin sections this user may manage</p>
          <div className={u.accessGrid}>
            {ACCESS_KEYS.map(([k, label]) => (
              <label key={k} className={s.check}>
                <input type="checkbox" checked={Boolean(access[k])} onChange={() => toggle(k)} disabled={role !== 'admin' || !boss} /> {label}
              </label>
            ))}
          </div>
          {role !== 'admin' && <p className={s.meta}>Section access applies only to admins.</p>}
          {role === 'admin' && <p className={s.meta}>Tick nothing to give this admin every section (except managing admins).</p>}
        </div>
        <label className={s.field}>
          <span>Access JSON (advanced)</span>
          <textarea
            className={`input ${s.mono}`}
            rows={12}
            readOnly={!boss}
            value={json}
            onChange={(e) => {
              setJson(e.target.value);
              try {
                setAccess(JSON.parse(e.target.value || '{}'));
              } catch {}
            }}
          />
        </label>
      </div>
      <button
        type="button"
        className="btn btn-primary"
        disabled={act.busy}
        onClick={async () => {
          let parsed;
          try {
            parsed = JSON.parse(json || '{}');
          } catch (e) {
            act.setError({ message: `Invalid JSON: ${e.message}` });
            return;
          }
          if (!boss && (role === 'admin' || user.role === 'admin')) {
            act.setError({ message: 'Only the main admin can make or remove admins.' });
            return;
          }
          if (role !== user.role && !confirm(`Change role of ${user.name || user.id} from ${user.role} to ${role}?`)) return;
          if (await act.run(() => admin.updateUser({ id: user.raw.id ?? user.id, role, ...(boss && { access: parsed }) }), 'Role and access saved.')) onSaved({ role, access: parsed });
        }}
      >
        Save role & access
      </button>
      <Status error={act.error} msg={act.msg} />
    </Section>
  );
}

function NotifyForm({ user, onDone }) {
  return (
    <RecordForm
      submitLabel="Send notification"
      fields={[
        { name: 'type', type: 'select', options: ['general', 'offer', 'booking', 'horoscope', 'panchang', 'live', 'system'] },
        { name: 'title', type: 'bilingual', label: 'Title' },
        { name: 'body', type: 'bilingualText', label: 'Message' },
        { name: 'href', label: 'Link (optional)', placeholder: '/account?tab=bookings' },
      ]}
      record={{ type: 'general' }}
      onSubmit={async (body) => {
        const res = await admin.broadcastNotification({ ...body, audience: 'user_ids', user_ids: [user.raw.id ?? user.id] });
        onDone?.();
        return res;
      }}
    />
  );
}

/* ---------------- page ---------------- */

const TABS = [
  ['overview', 'Overview'],
  ['orders', 'Orders'],
  ['bookings', 'Bookings'],
  ['payments', 'Payments'],
  ['pandit', 'Pandit profile'],
  ['ai', 'AI readings'],
  ['notifications', 'Notifications'],
  ['activity', 'Activity log'],
  ['access', 'Role & access'],
  ['raw', 'Raw data'],
];

export default function AdminUserDetail() {
  const { id: rawId } = useParams();
  const id = decodeURIComponent(String(rawId || ''));
  const router = useRouter();
  const { user: me } = useAuth();
  const [user, setUser] = useState(null);
  const [loadErr, setLoadErr] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [tab, setTab] = useState('overview');
  const [rel, setRel] = useState({});
  const [relTick, setRelTick] = useState(0);
  const [drawer, setDrawer] = useState(null); // 'edit' | 'notify'
  const act = useAction();

  // Fresh copy of the user from the server (search by id, then by the cached email/phone).
  useEffect(() => {
    let off = false;
    (async () => {
      const cached = recallUser(id);
      if (cached && !off) setUser(normalizeAdminUser(cached)); // instant view from the list row, refreshed below
      const tries = [id, cached?.email, cached?.phone_number || cached?.phone].filter(Boolean);
      for (const q of tries) {
        try {
          const res = await admin.listUsers({ search: q, limit: 100, page: 1 });
          const row = asList(res?.data).find((r) => idStr(r.id ?? r.user_id) === id);
          if (row) {
            if (!off) {
              rememberUser(row);
              setUser(normalizeAdminUser(row));
              setNotFound(false);
            }
            return;
          }
        } catch (e) {
          if (!off) setLoadErr(e);
          return;
        }
      }
      if (!off && !cached) setNotFound(true);
    })();
    return () => {
      off = true;
    };
  }, [id]);

  // Everything linked to this user.
  const contactKey = user ? `${user.id}|${user.email}|${user.phone}|${user.name}` : '';
  useEffect(() => {
    if (!user) return;
    let off = false;
    const set = (k, v) => !off && setRel((p) => ({ ...p, [k]: v }));
    const mine = (r) => ({ ...r, rows: r.rows.filter((row) => belongsTo(row, user)) });
    const queries = [user.email, user.phone, user.phone?.replace(/\D/g, '').slice(-10)];

    searchMerged((q) => admin.listOrders({ q }), queries, (o) => idStr(pick(o, 'order_no', 'id'))).then((r) => set('orders', mine(r)));
    searchMerged((q) => admin.listBookings({ q }), queries, (b) => idStr(pick(b, 'booking_no', 'id'))).then((r) => set('bookings', mine(r)));
    settle(admin.listPayments({})).then((r) => set('payments', r));
    settle(admin.listAiReadings({})).then((r) => set('ai', { ...r, rows: r.rows.filter((x) => idStr(pick(x, 'user_id', 'userId')) === user.id) }));
    searchMerged((q) => admin.listPandits({ q }), [user.phone, user.name], (p) => idStr(p.id)).then((r) =>
      set('pandit', {
        ...r,
        rows: r.rows.filter(
          (p) => idStr(pick(p, 'user_id', 'userId')) === user.id || (user.phone && String(p.phone || '').replace(/\D/g, '').slice(-10) === String(user.phone).replace(/\D/g, '').slice(-10))
        ),
      })
    );
    settle(admin.listSentNotifications()).then((r) =>
      set('notifications', {
        ...r,
        rows: r.rows.filter((n) => {
          const ids = parseMaybeJson(pick(n, 'user_ids', 'userIds'));
          return idStr(pick(n, 'user_id', 'userId')) === user.id || (Array.isArray(ids) && ids.map(idStr).includes(user.id)) || pick(n, 'audience') === 'all';
        }),
      })
    );
    Promise.all([settle(admin.listAuditLogs({ entity: 'users' })), user.role === 'admin' ? settle(admin.listAuditLogs({})) : Promise.resolve({ ok: true, rows: [] })]).then(([about, all]) =>
      set('activity', {
        ok: about.ok || all.ok,
        error: about.error,
        rows: [
          ...about.rows.filter((l) => idStr(pick(l, 'entity_id', 'entityId', 'record_id')) === user.id),
          ...all.rows.filter((l) => idStr(pick(l, 'admin_id', 'adminId', 'user_id')) === user.id),
        ],
      })
    );
    return () => {
      off = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contactKey, relTick]);

  // Payments: keep the ones that belong to the user's orders/bookings or carry the user's id/contact.
  const payments = useMemo(() => {
    const p = rel.payments;
    if (!p) return null;
    const orderIds = new Set((rel.orders?.rows || []).flatMap((o) => [idStr(o.id), idStr(pick(o, 'order_no'))]).filter(Boolean));
    const bookingIds = new Set((rel.bookings?.rows || []).flatMap((b) => [idStr(b.id), idStr(pick(b, 'booking_no'))]).filter(Boolean));
    return {
      ...p,
      rows: p.rows.filter((x) => {
        const type = String(pick(x, 'payable_type') || '');
        const pid = idStr(pick(x, 'payable_id', 'payable_no', 'order_no', 'booking_no'));
        return belongsTo(x, user) || (type === 'order' && orderIds.has(pid)) || (type === 'booking' && bookingIds.has(pid));
      }),
    };
  }, [rel.payments, rel.orders, rel.bookings, user]);

  const spent = useMemo(() => {
    let paid = 0;
    let all = 0;
    for (const o of rel.orders?.rows || []) {
      const t = Number(pick(o, 'total', 'grand_total') ?? o.totals?.total ?? 0);
      all += t;
      if (String(pick(o, 'payment_status') || '').toLowerCase() === 'paid') paid += t;
    }
    for (const b of rel.bookings?.rows || []) if (String(pick(b, 'payment_status') || '').toLowerCase() === 'paid') paid += Number(b.price || 0);
    return { paid, all };
  }, [rel.orders, rel.bookings]);

  if (!user) {
    return (
      <div>
        <p>
          <Link href="/admin/users">← All users</Link>
        </p>
        {loadErr ? <p className="error-text">{errText(loadErr)}</p> : notFound ? <p className="muted">User #{id} was not found.</p> : <p className={s.loading}>Loading user…</p>}
      </div>
    );
  }

  const protectedUser = isSuperAdmin(user) || (user.role === 'admin' && !canManageAdmins(me));

  const toggleStatus = async () => {
    if (protectedUser) return;
    const next = user.disabled ? 'active' : 'disabled';
    if (!confirm(`${user.disabled ? 'Enable' : 'Disable'} ${user.name || user.email || user.id}? ${user.disabled ? '' : 'They will be signed out and unable to sign in.'}`)) return;
    if (await act.run(() => admin.setUserStatus(user.raw.id ?? user.id, next), `User ${next === 'active' ? 'enabled' : 'disabled'}.`)) {
      const raw = { ...user.raw, status: next, ...(user.raw.is_active !== undefined && { is_active: next === 'active' ? 1 : 0 }) };
      rememberUser(raw);
      setUser(normalizeAdminUser(raw));
    }
  };

  const remove = async () => {
    if (protectedUser) return;
    const typed = prompt(`Type DELETE to permanently delete ${user.name || user.email || user.id}.`);
    if (typed !== 'DELETE') return;
    if (await act.run(() => admin.deleteUser(user.raw.id ?? user.id), 'User deleted.')) router.push('/admin/users');
  };

  const patchLocal = (patch) => {
    const raw = { ...user.raw, ...patch };
    rememberUser(raw);
    setUser(normalizeAdminUser(raw));
  };

  const counts = {
    orders: rel.orders?.rows.length,
    bookings: rel.bookings?.rows.length,
    payments: payments?.rows.length,
    ai: rel.ai?.rows.length,
    pandit: rel.pandit?.rows.length,
    notifications: rel.notifications?.rows.length,
    activity: rel.activity?.rows.length,
  };

  return (
    <div>
      <p className={u.crumb}>
        <Link href="/admin/users">← All users</Link>
      </p>

      <header className={u.hero}>
        <UserAvatar user={user} size={76} />
        <div className={u.heroMain}>
          <h1>
            {user.name || <span className="muted">(no name)</span>} <RoleBadge role={isSuperAdmin(user) ? 'main admin' : user.role} /> <StatusBadge status={user.status} />
          </h1>
          <p className={u.heroMeta}>
            <span>#{user.id}</span>
            {user.username && <span>@{user.username}</span>}
            {user.email && (
              <span>
                {user.email} {user.emailVerified && <i className={u.tick}>✓</i>}
              </span>
            )}
            {user.phone && (
              <span>
                {user.phone} {user.phoneVerified && <i className={u.tick}>✓</i>}
              </span>
            )}
          </p>
          <p className={u.heroMeta}>
            <span>Joined {fmtDate(user.createdAt)}</span>
            <span>Last login {user.lastLoginAt ? timeAgo(user.lastLoginAt) : '—'}</span>
            {(user.city || user.state) && <span>{[user.city, user.state].filter(Boolean).join(', ')}</span>}
          </p>
        </div>
        <div className={u.heroActions}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDrawer('edit')}>
            Edit profile
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDrawer('notify')}>
            Send notification
          </button>
          {!protectedUser && (
            <>
          <button type="button" className={`btn btn-sm ${user.disabled ? 'btn-primary' : u.warnBtn}`} disabled={act.busy} onClick={toggleStatus}>
            {user.disabled ? 'Enable user' : 'Disable user'}
          </button>
          <button type="button" className={`btn btn-sm ${u.dangerBtn}`} disabled={act.busy} onClick={remove}>
            Delete
          </button>
            </>
          )}
        </div>
      </header>
      <Status error={act.error} msg={act.msg} />

      <div className={s.cards}>
        <button type="button" className={`${s.stat} ${u.statBtn}`} onClick={() => setTab('orders')}>
          <b>{counts.orders ?? '…'}</b>
          <span>orders</span>
        </button>
        <button type="button" className={`${s.stat} ${u.statBtn}`} onClick={() => setTab('bookings')}>
          <b>{counts.bookings ?? '…'}</b>
          <span>bookings</span>
        </button>
        <button type="button" className={`${s.stat} ${u.statBtn}`} onClick={() => setTab('payments')}>
          <b>{rupees(spent.paid)}</b>
          <span>paid · {rupees(spent.all)} ordered</span>
        </button>
        <button type="button" className={`${s.stat} ${u.statBtn}`} onClick={() => setTab('ai')}>
          <b>{counts.ai ?? '…'}</b>
          <span>AI readings</span>
        </button>
        <button type="button" className={`${s.stat} ${u.statBtn}`} onClick={() => setTab('pandit')}>
          <b>{counts.pandit == null ? '…' : counts.pandit ? 'Yes' : 'No'}</b>
          <span>pandit profile</span>
        </button>
      </div>

      <nav className={u.tabs} aria-label="User sections">
        {TABS.map(([k, label]) => (
          <button key={k} type="button" className={tab === k ? u.tabOn : ''} aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)}>
            {label}
            {counts[k] != null && <span className={u.count}>{counts[k]}</span>}
          </button>
        ))}
        <button type="button" className={u.refresh} onClick={() => setRelTick((n) => n + 1)} title="Reload related data">
          ↻
        </button>
      </nav>

      {tab === 'overview' && <OverviewTab user={user} />}
      {tab === 'orders' && <OrdersTab state={rel.orders} />}
      {tab === 'bookings' && <BookingsTab state={rel.bookings} />}
      {tab === 'payments' && <GenericTab title="Payments" state={payments} empty="No payments found for this user." prefer={['id', 'payable_type', 'payable_id', 'gateway', 'amount', 'status', 'created_at']} />}
      {tab === 'pandit' && <PanditTab state={rel.pandit} reload={() => setRelTick((n) => n + 1)} />}
      {tab === 'ai' && <GenericTab title="AI readings" state={rel.ai} empty="No AI readings by this user." prefer={['id', 'type', 'status', 'model', 'tokens_in', 'tokens_out', 'cost_usd', 'created_at']} />}
      {tab === 'notifications' && (
        <GenericTab title="Notifications sent to this user" state={rel.notifications} empty="No notifications sent to this user." prefer={['id', 'type', 'title', 'audience', 'href', 'created_at']} />
      )}
      {tab === 'activity' && <GenericTab title="Audit log" state={rel.activity} empty="No admin changes recorded for this user." prefer={['id', 'action', 'entity', 'entity_id', 'admin_id', 'ip', 'created_at']} />}
      {tab === 'access' && <AccessTab key={user.role + JSON.stringify(user.access)} user={user} me={me} onSaved={patchLocal} />}
      {tab === 'raw' && (
        <Section title="Raw user record">
          <JsonView value={Object.fromEntries(Object.entries(user.raw).filter(([k]) => !HIDDEN.test(k)))} />
        </Section>
      )}

      {drawer === 'edit' && (
        <Drawer title={`Edit ${user.name || user.id}`} onClose={() => setDrawer(null)}>
          <RecordForm
            fields={[
              { name: 'name' },
              { name: 'email' },
              { name: 'phone_number', label: 'phone_number', placeholder: '+919876543210' },
              { name: 'username' },
              { name: 'city' },
              { name: 'state' },
              { name: 'dob', type: 'date', label: 'date of birth' },
              { name: 'language', type: 'select', options: ['', 'hi', 'en'] },
              { name: 'password', label: 'new password (leave empty to keep)', help: 'min 8 chars with upper, lower, digit and symbol' },
            ]}
            record={{ ...user.raw, phone_number: user.raw.phone_number ?? user.phone ?? '', password: '' }}
            onlyChanged
            submitLabel="Save changes"
            onSubmit={async (body) => {
              if (!body.password) delete body.password;
              const res = await admin.updateUser({ id: user.raw.id ?? user.id, ...body });
              const { password, ...visible } = body;
              patchLocal(visible);
              return res;
            }}
          />
        </Drawer>
      )}
      {drawer === 'notify' && (
        <Drawer title={`Notify ${user.name || user.id}`} onClose={() => setDrawer(null)}>
          <NotifyForm user={user} onDone={() => setRelTick((n) => n + 1)} />
        </Drawer>
      )}
    </div>
  );
}
