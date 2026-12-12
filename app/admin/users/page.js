'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { asList } from '@/lib/api';
import * as admin from '@/lib/services/admin';
import { useLoad, useAction, Status, PageHead, Drawer, RecordForm, Pager, downloadText, errText } from '@/components/admin/kit';
import { normalizeAdminUser, rememberUser, fmtDate, timeAgo, usersCsv, ROLES } from '@/components/admin/userModel';
import { UserAvatar, RoleBadge, StatusBadge } from '@/components/admin/UserBits';
import { useAuth } from '@/lib/auth';
import { isSuperAdmin } from '@/lib/adminRoles';
import s from '../admin.module.css';
import u from './users.module.css';

const CREATE_FIELDS = [
  { name: 'name', required: true },
  { name: 'email', required: true },
  { name: 'password', help: 'min 8 chars with upper, lower, digit and symbol' },
  { name: 'phone_number', label: 'phone_number', placeholder: '+919876543210' },
];

export default function UsersPage() {
  const router = useRouter();
  const { user: me } = useAuth();
  const [filters, setFilters] = useState({ page: 1, limit: 20, search: '' });
  const [draft, setDraft] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [creating, setCreating] = useState(false);
  const { loading, error, data, meta, reload } = useLoad(() => admin.listUsers(filters), [JSON.stringify(filters)]);
  const act = useAction();

  const all = useMemo(() => asList(data).map(normalizeAdminUser).filter(Boolean), [data]);
  const users = all.filter((x) => (!role || x.role === role) && (!status || x.status === status));
  const total = meta?.total ?? meta?.count ?? data?.total ?? data?.pagination?.total;
  const counts = useMemo(() => {
    const c = { admin: 0, pandit: 0, astrologer: 0, disabled: 0, verified: 0 };
    for (const x of all) {
      if (c[x.role] !== undefined) c[x.role] += 1;
      if (x.disabled) c.disabled += 1;
      if (x.emailVerified || x.phoneVerified) c.verified += 1;
    }
    return c;
  }, [all]);

  const open = (user) => {
    rememberUser(user.raw);
    router.push(`/admin/users/${encodeURIComponent(user.id)}`);
  };

  const toggle = async (user) => {
    const next = user.disabled ? 'active' : 'disabled';
    if (!confirm(`${user.disabled ? 'Enable' : 'Disable'} ${user.name || user.email || user.id}?`)) return;
    if (await act.run(() => admin.setUserStatus(user.raw.id ?? user.id, next), `User ${next === 'active' ? 'enabled' : 'disabled'}.`)) reload();
  };

  return (
    <div>
      <PageHead title="Users">
        <button type="button" className="btn btn-ghost btn-sm" disabled={!users.length} onClick={() => downloadText(usersCsv(users), `users-page-${filters.page}.csv`)}>
          Export CSV
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={reload}>
          Refresh
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setCreating(true)}>
          + New user
        </button>
      </PageHead>

      <div className={s.cards}>
        <div className={s.stat}>
          <b>{total ?? all.length}</b>
          <span>{total != null ? 'total users' : 'users on this page'}</span>
        </div>
        <div className={s.stat}>
          <b>{counts.admin}</b>
          <span>admins (this page)</span>
        </div>
        <div className={s.stat}>
          <b>{counts.pandit + counts.astrologer}</b>
          <span>pandits / astrologers</span>
        </div>
        <div className={s.stat}>
          <b>{counts.verified}</b>
          <span>verified</span>
        </div>
        <div className={s.stat}>
          <b>{counts.disabled}</b>
          <span>disabled</span>
        </div>
      </div>

      <form
        className={s.filters}
        onSubmit={(e) => {
          e.preventDefault();
          setFilters((f) => ({ ...f, page: 1, search: draft.trim() }));
        }}
      >
        <label className={s.filter} style={{ flex: 2 }}>
          <span>Search name, email, phone or ID</span>
          <input className="input" type="search" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="e.g. aarav or 98765…" />
        </label>
        <label className={s.filter}>
          <span>Role</span>
          <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="">All roles</option>
            {ROLES.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <label className={s.filter}>
          <span>Status</span>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Any status</option>
            <option value="active">active</option>
            <option value="disabled">disabled</option>
          </select>
        </label>
        <label className={s.filter}>
          <span>Per page</span>
          <select className="input" value={filters.limit} onChange={(e) => setFilters((f) => ({ ...f, page: 1, limit: Number(e.target.value) }))}>
            {[20, 50, 100].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <button className="btn btn-primary btn-sm">Search</button>
        {filters.search && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setDraft('');
              setFilters((f) => ({ ...f, page: 1, search: '' }));
            }}
          >
            Clear
          </button>
        )}
      </form>
      {(role || status) && <p className={s.meta}>Role and status filters apply to the users loaded on this page.</p>}

      <Status loading={loading} error={error || act.error} msg={act.msg} />

      {!loading && !error && (
        <>
          {users.length === 0 ? (
            <p className="muted">No users found.</p>
          ) : (
            <div className={s.tableWrap}>
              <table className={`${s.table} ${u.table}`}>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Contact</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Last login</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {users.map((x) => (
                    <tr key={x.id} className={u.clickRow} onClick={() => open(x)}>
                      <td>
                        <div className={u.who}>
                          <UserAvatar user={x} />
                          <div>
                            <b>{x.name || <span className="muted">(no name)</span>}</b>
                            <small>
                              #{x.id}
                              {x.username && ` · @${x.username}`}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className={u.contact}>
                          {x.email && (
                            <span>
                              {x.email} {x.emailVerified && <i title="Email verified" className={u.tick}>✓</i>}
                            </span>
                          )}
                          {x.phone && (
                            <span>
                              {x.phone} {x.phoneVerified && <i title="Phone verified" className={u.tick}>✓</i>}
                            </span>
                          )}
                          {!x.email && !x.phone && <span className="muted">—</span>}
                        </div>
                      </td>
                      <td>
                        <RoleBadge role={isSuperAdmin(x) ? 'main admin' : x.role} />
                      </td>
                      <td>
                        <StatusBadge status={x.status} />
                      </td>
                      <td title={x.createdAt || ''}>{fmtDate(x.createdAt)}</td>
                      <td title={x.lastLoginAt || ''}>{x.lastLoginAt ? timeAgo(x.lastLoginAt) : '—'}</td>
                      <td className={s.actionsCell} onClick={(e) => e.stopPropagation()}>
                        <Link href={`/admin/users/${encodeURIComponent(x.id)}`} className={s.linkBtn} onClick={() => rememberUser(x.raw)}>
                          View
                        </Link>
                        {!isSuperAdmin(x) && (x.role !== 'admin' || isSuperAdmin(me)) && (
                          <button type="button" className={`${s.linkBtn} ${x.disabled ? '' : s.danger}`} disabled={act.busy} onClick={() => toggle(x)}>
                            {x.disabled ? 'Enable' : 'Disable'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pager filters={filters} setFilters={setFilters} meta={meta || data?.pagination} count={all.length} />
        </>
      )}

      {creating && (
        <Drawer title="New user" onClose={() => setCreating(false)}>
          <RecordForm
            fields={CREATE_FIELDS}
            submitLabel="Create user"
            onSubmit={async (body) => {
              const res = await admin.createUser(body);
              reload();
              return res;
            }}
          />
        </Drawer>
      )}
      {error && error.status === 403 && <p className={s.warn}>Your account does not have access to Users ({errText(error)}).</p>}
    </div>
  );
}
