'use client';

import * as admin from '@/lib/services/admin';
import { CrudSection, useAction, Status } from '@/components/admin/kit';
import s from '../admin.module.css';

function StatusToggle({ row, reload }) {
  const act = useAction();
  const disabled = String(row.status || '').toLowerCase() === 'disabled';
  const next = disabled ? 'active' : 'disabled';
  return (
    <>
      <button
        type="button"
        className={`${s.linkBtn} ${disabled ? '' : s.danger}`}
        disabled={act.busy}
        onClick={async () => {
          if (!confirm(`${disabled ? 'Enable' : 'Disable'} user ${row.id}?`)) return;
          if (await act.run(() => admin.setUserStatus(row.id, next))) reload();
        }}
      >
        {disabled ? 'Enable' : 'Disable'}
      </button>
      {act.error && <Status error={act.error} />}
    </>
  );
}

export default function UsersPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Users',
        noun: 'user',
        pager: true,
        defaultFilters: { page: 1, limit: 20, search: '' },
        filters: [{ name: 'search', label: 'Search name / email / phone' }, { name: 'limit', type: 'select', options: ['20', '50', '100'] }],
        list: (f) => admin.listUsers(f),
        prefer: ['id', 'name', 'email', 'phone', 'phone_number', 'role', 'status', 'created_at'],
        createFields: [
          { name: 'name', required: true },
          { name: 'email', required: true },
          { name: 'password', help: 'min 8, upper, lower, digit, symbol' },
          { name: 'phone_number', placeholder: '+919876543210' },
        ],
        fields: [
          { name: 'name' },
          { name: 'email' },
          { name: 'phone_number' },
          { name: 'role', type: 'select', options: ['user', 'pandit', 'astrologer', 'admin'] },
          { name: 'access', type: 'json', help: 'e.g. {"orders": true, "bookings": true}', default: '{}' },
        ],
        create: (body) => admin.createUser(body),
        update: (row, body) => admin.updateUser({ id: row.id, ...body }),
        remove: (row) => admin.deleteUser(row.id),
        rowActions: (row, reload) => <StatusToggle row={row} reload={reload} />,
      }}
    />
  );
}
