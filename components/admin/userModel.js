'use client';

/*
 * Admin user model. GET /admin/users returns rows in the backend's own casing, so this maps every
 * field name the PHP backend might use to one shape, and keeps the original row in `raw` so the
 * detail page can still show every field the server sends.
 */

const first = (row, ...keys) => {
  for (const k of keys) {
    const v = row?.[k];
    if (v !== undefined && v !== null && v !== '') return v;
  }
  return null;
};

const truthy = (v) => v === true || v === 1 || v === '1' || v === 'true' || v === 'yes';

/** Parses a JSON-string column (access, providers…) and leaves objects alone. */
export function parseMaybeJson(v) {
  if (typeof v !== 'string') return v;
  const t = v.trim();
  if (!(t.startsWith('{') || t.startsWith('['))) return v;
  try {
    return JSON.parse(t);
  } catch {
    return v;
  }
}

export function normalizeAdminUser(row) {
  if (!row || typeof row !== 'object') return null;
  const avatar = first(row, 'avatar_url', 'avatarUrl', 'avatar', 'photo', 'photo_url', 'profile_photo', 'profile_image', 'image', 'picture');
  const statusRaw = first(row, 'status', 'account_status');
  const disabled =
    String(statusRaw || '').toLowerCase() === 'disabled' ||
    String(statusRaw || '').toLowerCase() === 'blocked' ||
    String(statusRaw || '').toLowerCase() === 'inactive' ||
    row.is_active === 0 || row.is_active === false || row.is_active === '0' ||
    truthy(row.is_disabled) || truthy(row.disabled) || truthy(row.is_blocked);
  const phone = first(row, 'phone', 'phone_number', 'phoneNumber', 'mobile', 'mobile_number');
  const emailVerified = first(row, 'email_verified_at', 'emailVerifiedAt');
  const phoneVerified = first(row, 'phone_verified_at', 'phoneVerifiedAt');

  return {
    raw: row,
    id: row.id != null ? String(row.id) : first(row, 'user_id', 'uid') != null ? String(first(row, 'user_id', 'uid')) : '',
    name: first(row, 'name', 'full_name', 'fullName', 'display_name') || [row.first_name, row.last_name].filter(Boolean).join(' ') || '',
    username: first(row, 'username', 'user_name'),
    email: first(row, 'email', 'email_address'),
    phone: phone ? String(phone) : null,
    avatar: typeof avatar === 'object' ? avatar?.url || null : avatar,
    role: String(first(row, 'role', 'user_role', 'type') || 'user').toLowerCase(),
    status: disabled ? 'disabled' : String(statusRaw || 'active').toLowerCase(),
    disabled,
    emailVerified: emailVerified ? true : truthy(first(row, 'email_verified', 'is_email_verified', 'emailVerified')),
    phoneVerified: phoneVerified ? true : truthy(first(row, 'phone_verified', 'is_phone_verified', 'phoneVerified')),
    language: first(row, 'language', 'lang', 'preferred_language'),
    city: first(row, 'city', 'city_name'),
    state: first(row, 'state', 'state_name'),
    cityId: first(row, 'city_id', 'cityId'),
    dob: first(row, 'dob', 'date_of_birth', 'birth_date'),
    gender: first(row, 'gender'),
    access: parseMaybeJson(first(row, 'access', 'permissions', 'admin_access')) || {},
    providers: parseMaybeJson(first(row, 'providers', 'logins', 'login_methods', 'auth_providers', 'social_accounts')),
    createdAt: first(row, 'created_at', 'createdAt', 'joined_at', 'registered_at'),
    updatedAt: first(row, 'updated_at', 'updatedAt'),
    lastLoginAt: first(row, 'last_login_at', 'lastLoginAt', 'last_login', 'last_seen_at', 'last_active_at'),
    lastLoginIp: first(row, 'last_login_ip', 'last_ip', 'ip'),
    manobalSync: truthy(first(row, 'manobal_sync', 'manobalSync')),
    freeConsult: truthy(first(row, 'free_consult_available', 'freeConsultAvailable')),
    hasPassword: row.has_password != null ? truthy(row.has_password) : row.hasPassword != null ? truthy(row.hasPassword) : null,
  };
}

export const ROLES = ['user', 'pandit', 'astrologer', 'admin'];

/** Admin sections an admin user can be given access to (PUT /admin/users { access }). */
export const ACCESS_KEYS = [
  ['users', 'Users'],
  ['orders', 'Orders'],
  ['payments', 'Payments & refunds'],
  ['bookings', 'Bookings'],
  ['products', 'Products & shop config'],
  ['astrologers', 'Astrologers & live'],
  ['pandits', 'Pandit Sangh & ledger'],
  ['newsletter', 'Newsletter'],
  ['content', 'Content & horoscopes'],
  ['inquiries', 'Inquiries'],
  ['notifications', 'Notifications'],
  ['ai', 'AI readings'],
  ['settings', 'Settings'],
  ['audit', 'Audit logs'],
];

export function fmtDateTime(v) {
  if (!v) return '—';
  const s = String(v);
  const d = new Date(/^\d{4}-\d{2}-\d{2} \d/.test(s) ? s.replace(' ', 'T') : s);
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function fmtDate(v) {
  if (!v) return '—';
  const d = new Date(String(v).length <= 10 ? `${v}T00:00:00` : String(v).replace(' ', 'T'));
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function timeAgo(v) {
  if (!v) return '';
  const d = new Date(String(v).replace(' ', 'T'));
  const sec = (Date.now() - d.getTime()) / 1000;
  if (Number.isNaN(sec)) return '';
  if (sec < 60) return 'just now';
  const steps = [
    [3600, 60, 'min'],
    [86400, 3600, 'h'],
    [2592000, 86400, 'd'],
    [31536000, 2592000, 'mo'],
  ];
  for (const [lim, div, unit] of steps) if (sec < lim) return `${Math.floor(sec / div)}${unit} ago`;
  return `${Math.floor(sec / 31536000)}y ago`;
}

export const rupees = (n) => (n == null || n === '' || Number.isNaN(Number(n)) ? '—' : `₹${Number(n).toLocaleString('en-IN')}`);

export const initialsOf = (u) =>
  (u?.name || u?.email || u?.phone || '?')
    .replace(/@.*/, '')
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || '?';

/** Stable avatar colour from the id. */
export const hueOf = (id) => [...String(id || 'x')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

/** Does a related record (order, booking, payment…) belong to this user? */
export function belongsTo(row, user) {
  if (!row || !user) return false;
  const uid = first(row, 'user_id', 'userId', 'customer_id', 'owner_id');
  if (uid != null && String(uid) === user.id) return true;
  const c = row.customer && typeof row.customer === 'object' ? row.customer : row;
  const email = first(c, 'email', 'customer_email');
  const phone = first(c, 'phone', 'customer_phone', 'phone_number');
  const last10 = (p) => String(p || '').replace(/\D/g, '').slice(-10);
  if (user.email && email && String(email).toLowerCase() === user.email.toLowerCase()) return true;
  if (user.phone && phone && last10(phone) && last10(phone) === last10(user.phone)) return true;
  return false;
}

/* Cache of the row the admin clicked, so the detail page opens instantly. */
const CACHE = 'vd-admin-user-';
export function rememberUser(row) {
  try {
    sessionStorage.setItem(CACHE + row.id, JSON.stringify(row));
  } catch {}
}
export function recallUser(id) {
  try {
    const raw = sessionStorage.getItem(CACHE + id);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** CSV of user rows for download. */
export function usersCsv(users) {
  const cols = ['id', 'name', 'username', 'email', 'phone', 'role', 'status', 'emailVerified', 'phoneVerified', 'city', 'state', 'language', 'createdAt', 'lastLoginAt'];
  const esc = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '﻿' + [cols.join(','), ...users.map((u) => cols.map((c) => esc(u[c])).join(','))].join('\r\n');
}
