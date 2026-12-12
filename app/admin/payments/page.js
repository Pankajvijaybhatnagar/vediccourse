'use client';

import * as admin from '@/lib/services/admin';
import { CrudSection, ActionForm, JsonView, useLoad, Status, opt } from '@/components/admin/kit';

function PaymentDetail({ row, reload }) {
  const full = useLoad(() => admin.getPayment(row.id), [row.id]);
  return (
    <>
      <Status loading={full.loading} error={full.error} />
      <JsonView value={full.data || row} />
      <ActionForm
        title="Refund"
        fields={[{ name: 'amount', type: 'number', help: 'rupees; leave empty for a full refund' }]}
        submitLabel="Refund payment"
        onSubmit={async ({ amount }) => {
          if (!confirm(`Refund ${amount ? `₹${amount}` : 'the full amount'} for payment ${row.id}?`)) return null;
          const res = await admin.refundPayment(row.id, amount);
          reload();
          full.reload();
          return res;
        }}
      />
    </>
  );
}

export default function PaymentsPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Payments',
        noun: 'payment',
        filters: [
          { name: 'payableType', label: 'payable_type', type: 'select', options: opt('order', 'booking') },
          { name: 'status', type: 'select', options: opt('created', 'pending', 'paid', 'captured', 'failed', 'refunded') },
        ],
        list: (f) => admin.listPayments(f),
        prefer: ['id', 'payable_type', 'payable_id', 'gateway', 'gateway_order_id', 'amount', 'status', 'created_at'],
        detail: (row, reload) => <PaymentDetail row={row} reload={reload} />,
      }}
    />
  );
}
