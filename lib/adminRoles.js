'use client';

/*
 * Admin roles in the admin panel.
 *
 *   Main admin (super admin): the account(s) in NEXT_PUBLIC_SUPER_ADMIN_EMAILS. Sees every section and is the only
 *     one who can make or remove admins and set their section access. Cannot be disabled, deleted or demoted here.
 *   Admin: users with role "admin". They see the sections listed in their `access` map
 *     (e.g. { "orders": true, "bookings": true }). An admin with an empty access map sees every section
 *     except admin management.
 *
 * These checks only shape the UI. The PHP backend must enforce the same rules on /admin/* (see the README note in
 * the admin Users page): the browser can never be trusted to protect data on its own.
 */

const DEFAULT_SUPER_ADMINS = 'official.29041998@gmail.com';

export const SUPER_ADMIN_EMAILS = (process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAILS || DEFAULT_SUPER_ADMINS)
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

const emailOf = (u) => String(u?.email || u?.raw?.email || '').trim().toLowerCase();

export const isSuperAdmin = (u) => Boolean(u && SUPER_ADMIN_EMAILS.includes(emailOf(u)));

export const isAdmin = (u) => isSuperAdmin(u) || String(u?.role || '').toLowerCase() === 'admin';

/** Section keys for each admin page (matches ACCESS_KEYS in components/admin/userModel.js). */
export const SECTION_OF = {
  '/admin/users': 'users',
  '/admin/inquiries': 'inquiries',
  '/admin/notifications': 'notifications',
  '/admin/orders': 'orders',
  '/admin/payments': 'payments',
  '/admin/products': 'products',
  '/admin/shop-config': 'products',
  '/admin/bookings': 'bookings',
  '/admin/plans': 'bookings',
  '/admin/astrologers': 'astrologers',
  '/admin/live-sessions': 'astrologers',
  '/admin/pandits': 'pandits',
  '/admin/ledger': 'pandits',
  '/admin/subscribers': 'newsletter',
  '/admin/campaigns': 'newsletter',
  '/admin/content': 'content',
  '/admin/horoscopes': 'content',
  '/admin/upload': 'content',
  '/admin/ai-readings': 'ai',
  '/admin/settings': 'settings',
  '/admin/audit-logs': 'audit',
};

export function sectionFor(path) {
  if (!path) return null;
  const hit = Object.keys(SECTION_OF).find((p) => path === p || path.startsWith(`${p}/`));
  return hit ? SECTION_OF[hit] : null;
}

function accessMap(u) {
  let a = u?.access ?? u?.raw?.access ?? u?.permissions;
  if (typeof a === 'string') {
    try {
      a = JSON.parse(a);
    } catch {
      a = null;
    }
  }
  return a && typeof a === 'object' ? a : {};
}

/** Can this signed-in user open the admin section at `path`? */
export function canOpen(u, path) {
  if (isSuperAdmin(u)) return true;
  if (!isAdmin(u)) return false;
  const key = sectionFor(path);
  if (!key) return true; // dashboard
  const a = accessMap(u);
  const granted = Object.keys(a).filter((k) => a[k]);
  return granted.length === 0 || Boolean(a[key]);
}

/** Only the main admin may change roles to or from admin, or edit section access. */
export const canManageAdmins = (u) => isSuperAdmin(u);
