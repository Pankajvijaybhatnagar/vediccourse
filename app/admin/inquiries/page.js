'use client';

import * as admin from '@/lib/services/admin';
import { CrudSection, opt } from '@/components/admin/kit';

export default function InquiriesPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Inquiries',
        noun: 'inquiry',
        filters: [{ name: 'department', type: 'select', options: opt('support', 'sales', 'contact', 'general', 'shop', 'consultation') }],
        list: (f) => admin.listInquiries(f),
        prefer: ['id', 'department', 'name', 'email', 'phone', 'subject', 'status', 'created_at'],
        fields: [{ name: 'status', type: 'select', options: ['new', 'open', 'in_progress', 'resolved', 'closed'] }],
        update: (row, b) => admin.updateInquiry({ id: row.id, ...b }),
        remove: (row) => admin.deleteInquiry(row.id),
      }}
    />
  );
}
