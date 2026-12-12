'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { isAdmin, isSuperAdmin, canOpen } from '@/lib/adminRoles';
import s from '@/app/admin/admin.module.css';

export const ADMIN_NAV = [
  ['Overview', [['/admin', 'Dashboard']]],
  ['People', [['/admin/users', 'Users'], ['/admin/inquiries', 'Inquiries'], ['/admin/notifications', 'Notifications']]],
  ['Shop', [['/admin/orders', 'Orders'], ['/admin/payments', 'Payments'], ['/admin/products', 'Products'], ['/admin/shop-config', 'Shop config']]],
  ['Consultations', [['/admin/bookings', 'Bookings'], ['/admin/plans', 'Consultation plans'], ['/admin/astrologers', 'Astrologers'], ['/admin/live-sessions', 'Live sessions']]],
  ['Pandit Sangh', [['/admin/pandits', 'Pandits'], ['/admin/ledger', 'Pandit ledger']]],
  ['Newsletter', [['/admin/subscribers', 'Subscribers'], ['/admin/campaigns', 'Campaigns']]],
  ['Content', [['/admin/content', 'Content'], ['/admin/horoscopes', 'Horoscopes'], ['/admin/upload', 'Upload file']]],
  ['System', [['/admin/ai-readings', 'AI readings'], ['/admin/settings', 'Settings'], ['/admin/audit-logs', 'Audit logs']]],
];

/** /admin matches only itself; other sections also match their sub-pages (e.g. /admin/users/12). */
const isOn = (path, href) => path === href || (href !== '/admin' && path?.startsWith(`${href}/`));

export default function AdminShell({ children }) {
  const { user, ready, openSignIn } = useAuth();
  const path = usePathname();

  let body;
  if (!ready) {
    body = <p className={s.loading}>Checking your session…</p>;
  } else if (!user) {
    body = (
      <div className={s.gate}>
        <h1>Admin panel</h1>
        <p className="muted">Sign in with an admin account to continue.</p>
        <button type="button" className="btn btn-primary" onClick={() => openSignIn({ mode: 'email' })}>
          Sign in
        </button>
      </div>
    );
  } else {
    body = (
      <div className={s.shell}>
        <nav className={s.side} aria-label="Admin sections">
          <h2>VedicDhaam Admin</h2>
          {isSuperAdmin(user) && <p className={s.group}>Signed in as main admin</p>}
          {ADMIN_NAV.map(([group, all]) => [group, all.filter(([href]) => canOpen(user, href))]).filter(([, links]) => links.length).map(([group, links]) => (
            <div key={group}>
              <p className={s.group}>{group}</p>
              {links.map(([href, label]) => (
                <Link key={href} href={href} className={`${s.navLink} ${isOn(path, href) ? s.navOn : ''}`} aria-current={isOn(path, href) ? 'page' : undefined}>
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className={s.main}>
          {!isAdmin(user) ? (
            <p className={s.warn} role="alert">
              Not authorised: your account role is “{user.role || 'user'}”. Ask the main admin to give your account admin access.
            </p>
          ) : !canOpen(user, path) ? (
            <p className={s.warn} role="alert">
              You don&apos;t have access to this section. Ask the main admin to add it to your admin access.
            </p>
          ) : (
            children
          )}
        </div>
      </div>
    );
  }

  return (
    <section className="page-top">
      <div className="container">{body}</div>
    </section>
  );
}
