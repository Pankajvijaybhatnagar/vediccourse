'use client';

import { initialsOf, hueOf } from './userModel';
import u from '@/app/admin/users/users.module.css';

export function UserAvatar({ user, size = 38 }) {
  return (
    <span className={u.avatar} style={{ width: size, height: size, fontSize: size * 0.38, background: `hsl(${hueOf(user.id)} 55% 45%)` }} aria-hidden="true">
      {user.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.avatar} alt="" referrerPolicy="no-referrer" />
      ) : (
        initialsOf(user)
      )}
    </span>
  );
}

export function RoleBadge({ role }) {
  return <span className={`${u.badge} ${u[`role_${String(role).split(' ')[0]}`] || ''}`}>{role}</span>;
}

export function StatusBadge({ status }) {
  return <span className={`${u.badge} ${status === 'disabled' ? u.st_disabled : status === 'active' ? u.st_active : ''}`}>{status}</span>;
}
