'use client';

import * as admin from '@/lib/services/admin';
import { CrudSection, ActionForm, JsonView, opt } from '@/components/admin/kit';

export default function LedgerPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Pandit ledger',
        noun: 'ledger entry',
        defaultFilters: { payoutStatus: 'pending' },
        filters: [{ name: 'payoutStatus', label: 'payout_status', type: 'select', options: opt('pending', 'paid') }],
        list: (f) => admin.listLedger(f),
        prefer: ['id', 'job_id', 'pandit_id', 'kind', 'amount', 'role', 'percent', 'payout_status', 'payout_ref', 'created_at'],
        detail: (row, reload) => (
          <>
            <JsonView value={row} />
            <ActionForm
              title="Payout"
              record={row}
              fields={[
                { name: 'payout_status', type: 'select', options: ['paid', 'pending'] },
                { name: 'payout_ref', label: 'Payout reference (UTR)' },
              ]}
              submitLabel="Save payout"
              onSubmit={async (b) => {
                const res = await admin.markPayout(row.id, b.payout_status || 'paid', b.payout_ref);
                reload();
                return res;
              }}
            />
          </>
        ),
      }}
    />
  );
}
