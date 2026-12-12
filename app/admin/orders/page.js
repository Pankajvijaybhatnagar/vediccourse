'use client';

import * as admin from '@/lib/services/admin';
import { CrudSection, ActionForm, JsonView, useLoad, Status, useAction, opt } from '@/components/admin/kit';
import s from '../admin.module.css';

const STATUSES = ['placed', 'confirmed', 'energising', 'shipped', 'delivered', 'cancelled'];
const PAY = ['pending', 'paid', 'failed', 'refunded', 'cod_pending'];
const orderNoOf = (r) => r.order_no ?? r.orderNo ?? r.id;

function OrderDetail({ row, reload }) {
  const orderNo = orderNoOf(row);
  const full = useLoad(() => admin.getOrder(orderNo), [orderNo]);
  const link = useAction();
  const after = (res) => {
    reload();
    full.reload();
    return res;
  };
  return (
    <>
      <Status loading={full.loading} error={full.error} />
      <JsonView value={full.data || row} />
      <ActionForm
        title="Update status"
        record={full.data || row}
        fields={[
          { name: 'status', type: 'select', options: STATUSES },
          { name: 'admin_note', type: 'textarea' },
        ]}
        submitLabel="Update order"
        onSubmit={async (b) => after(await admin.updateOrder({ order_no: orderNo, ...b }))}
      />
      <ActionForm
        title="Ship order"
        record={full.data || row}
        fields={[{ name: 'tracking_no', label: 'Tracking no (AWB)' }, { name: 'courier' }]}
        submitLabel="Mark shipped"
        onSubmit={async (b) => after(await admin.updateOrder({ order_no: orderNo, status: 'shipped', ...b }))}
      />
      <section className={s.actionBox}>
        <h3>Payment link</h3>
        <p className="muted">Create a Razorpay payment link and SMS it to the customer.</p>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={link.busy}
          onClick={async () => {
            const res = await link.run(() => admin.orderPaymentLink(orderNo), 'Payment link created.');
            if (res?.data) link.setMsg(`Payment link: ${res.data.short_url || res.data.url || JSON.stringify(res.data)}`);
          }}
        >
          Send payment link
        </button>
        <Status error={link.error} msg={link.msg} />
      </section>
    </>
  );
}

export default function OrdersPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Orders',
        noun: 'order',
        idOf: orderNoOf,
        filters: [
          { name: 'status', type: 'select', options: opt(...STATUSES) },
          { name: 'paymentStatus', label: 'payment_status', type: 'select', options: opt(...PAY) },
          { name: 'q', label: 'Search' },
          { name: 'from', type: 'date' },
          { name: 'to', type: 'date' },
        ],
        list: (f) => admin.listOrders(f),
        prefer: ['order_no', 'created_at', 'name', 'phone', 'status', 'payment_method', 'payment_status', 'total'],
        detail: (row, reload) => <OrderDetail row={row} reload={reload} />,
      }}
    />
  );
}
