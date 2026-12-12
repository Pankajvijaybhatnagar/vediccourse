'use client';

import * as admin from '@/lib/services/admin';
import { CrudSection, useAction, Status, opt } from '@/components/admin/kit';
import s from '../admin.module.css';

const isVerified = (r) => r.verified === true || Number(r.verified) === 1;

function VerifyToggle({ row, reload }) {
  const act = useAction();
  const v = isVerified(row);
  return (
    <>
      <button
        type="button"
        className={`${s.linkBtn} ${v ? s.danger : ''}`}
        disabled={act.busy}
        onClick={async () => {
          if (await act.run(() => admin.verifyPandit(row.id, !v))) reload();
        }}
      >
        {v ? 'Unverify' : 'Verify'}
      </button>
      {act.error && <Status error={act.error} />}
    </>
  );
}

export default function PanditsPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Pandits',
        noun: 'pandit',
        filters: [
          { name: 'q', label: 'Search' },
          { name: 'verified', type: 'select', options: opt(['1', 'Verified'], ['0', 'Not verified']).map((o) => (Array.isArray(o) ? o : [o, 'Any'])) },
        ],
        list: (f) => admin.listPandits(f),
        prefer: ['id', 'name', 'name_hi', 'city', 'phone', 'specialities', 'experience', 'verified', 'created_at'],
        rowActions: (row, reload) => <VerifyToggle row={row} reload={reload} />,
      }}
    />
  );
}
