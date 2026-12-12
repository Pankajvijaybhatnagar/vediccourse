'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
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
          {ADMIN_NAV.map(([group, links]) => (
            <div key={group}>
              <p className={s.group}>{group}</p>
              {links.map(([href, label]) => (
                <Link key={href} href={href} className={`${s.navLink} ${path === href ? s.navOn : ''}`} aria-current={path === href ? 'page' : undefined}>
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className={s.main}>
          {user.role && user.role !== 'admin' && (
            <p className={s.warn} role="alert">
              Not authorised: your account role is “{user.role}”. Admin requests will be refused by the server (403) unless your account has admin access.
            </p>
          )}
          {children}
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
