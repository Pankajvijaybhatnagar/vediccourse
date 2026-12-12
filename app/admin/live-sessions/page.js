'use client';

import * as admin from '@/lib/services/admin';
import { CrudSection } from '@/components/admin/kit';

const FIELDS = [
  { name: 'astrologer_id', type: 'number', required: true },
  { name: 'topic', type: 'bilingual' },
  { name: 'starts_at', type: 'datetime' },
  { name: 'status', type: 'select', options: ['upcoming', 'live', 'ended'] },
  { name: 'stream_url' },
];

export default function LiveSessionsPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Live sessions',
        noun: 'live session',
        list: () => admin.listLiveSessions(),
        prefer: ['id', 'astrologer_id', 'topic', 'starts_at', 'status', 'stream_url'],
        createFields: FIELDS.filter((f) => f.name !== 'status'),
        fields: FIELDS,
        create: (b) => admin.createLiveSession(b),
        update: (row, b) => admin.updateLiveSession({ id: row.id, ...b }),
        remove: (row) => admin.deleteLiveSession(row.id),
      }}
    />
  );
}
