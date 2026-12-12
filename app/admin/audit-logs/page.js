'use client';

import * as admin from '@/lib/services/admin';
import { CrudSection, opt } from '@/components/admin/kit';

export default function AuditLogsPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Audit logs',
        noun: 'log entry',
        filters: [
          {
            name: 'entity',
            type: 'select',
            options: opt('orders', 'bookings', 'users', 'products', 'astrologers', 'live_sessions', 'consultation_plans', 'content', 'horoscopes', 'pandits', 'pandit_ledger', 'payments', 'settings', 'newsletter_campaigns', 'inquiries', 'notifications'),
          },
        ],
        list: (f) => admin.listAuditLogs(f),
        prefer: ['id', 'admin_id', 'action', 'entity', 'entity_id', 'ip', 'created_at'],
      }}
    />
  );
}
