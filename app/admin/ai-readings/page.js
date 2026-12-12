'use client';

import * as admin from '@/lib/services/admin';
import { CrudSection, opt } from '@/components/admin/kit';

export default function AiReadingsPage() {
  return (
    <CrudSection
      cfg={{
        title: 'AI readings log',
        noun: 'reading',
        filters: [
          { name: 'type', type: 'select', options: opt('palm', 'prashna') },
          { name: 'status', type: 'select', options: opt('ok', 'success', 'error', 'refused') },
        ],
        list: (f) => admin.listAiReadings(f),
        prefer: ['id', 'type', 'user_id', 'status', 'model', 'tokens_in', 'tokens_out', 'cost_usd', 'error', 'created_at'],
      }}
    />
  );
}
