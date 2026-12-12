'use client';

import * as admin from '@/lib/services/admin';
import { CrudSection, useAction, Status, downloadText, opt } from '@/components/admin/kit';

function ExportCsv() {
  const act = useAction();
  return (
    <>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        disabled={act.busy}
        onClick={() =>
          act.run(async () => {
            const res = await admin.exportSubscribersCsv();
            const text = typeof res === 'string' ? res : toCsv(res?.data);
            downloadText(text.startsWith('﻿') ? text : `﻿${text}`, `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`);
            return { message: 'CSV downloaded.' };
          })
        }
      >
        {act.busy ? 'Exporting…' : 'Export CSV'}
      </button>
      <Status error={act.error} />
    </>
  );
}

/** Fallback when the server answers JSON instead of text/csv. */
function toCsv(data) {
  const rows = Array.isArray(data) ? data : data?.items || data?.subscribers || [];
  if (!rows.length) return '';
  const keys = Object.keys(rows[0]);
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))].join('\r\n');
}

export default function SubscribersPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Newsletter subscribers',
        noun: 'subscriber',
        defaultFilters: { status: 'active' },
        filters: [{ name: 'status', type: 'select', options: opt('active', 'pending', 'unsubscribed') }],
        list: (f) => admin.listSubscribers(f),
        prefer: ['id', 'email', 'language', 'source', 'status', 'confirmed_at', 'created_at'],
        remove: (row) => admin.deleteSubscriber(row.id),
        headExtra: () => <ExportCsv />,
      }}
    />
  );
}
