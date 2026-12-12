'use client';

import * as admin from '@/lib/services/admin';
import { CrudSection, ActionForm, JsonView, useLoad, Status, opt } from '@/components/admin/kit';

const STATUSES = ['requested', 'confirmed', 'completed', 'cancelled', 'no_show'];
const idOf = (r) => r.booking_no ?? r.bookingNo ?? r.id;

function BookingDetail({ row, reload }) {
  const id = idOf(row);
  const full = useLoad(() => admin.getBooking(id), [id]);
  return (
    <>
      <Status loading={full.loading} error={full.error} />
      <JsonView value={full.data || row} />
      <ActionForm
        title="Update booking"
        record={full.data || row}
        fields={[
          { name: 'status', type: 'select', options: STATUSES },
          { name: 'scheduled_at', type: 'datetime' },
          { name: 'astrologer_id', type: 'number' },
          { name: 'payment_status', type: 'select', options: opt('unpaid', 'paid', 'free', 'refunded') },
        ]}
        submitLabel="Save booking"
        onSubmit={async (b) => {
          const res = await admin.updateBooking({ id, ...b });
          reload();
          full.reload();
          return res;
        }}
      />
    </>
  );
}

export default function BookingsPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Bookings',
        noun: 'booking',
        idOf,
        filters: [
          { name: 'status', type: 'select', options: opt(...STATUSES) },
          { name: 'q', label: 'Search' },
          { name: 'from', type: 'date' },
          { name: 'to', type: 'date' },
        ],
        list: (f) => admin.listBookings(f),
        prefer: ['booking_no', 'name', 'phone', 'plan', 'plan_key', 'mode', 'preferred_date', 'scheduled_at', 'status', 'payment_status', 'price'],
        detail: (row, reload) => <BookingDetail row={row} reload={reload} />,
      }}
    />
  );
}
