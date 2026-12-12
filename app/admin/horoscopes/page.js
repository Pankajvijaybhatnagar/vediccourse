'use client';

import { useState } from 'react';
import * as admin from '@/lib/services/admin';
import { CrudSection, Drawer, RecordForm, opt } from '@/components/admin/kit';

const SIGNS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
const PERIODS = ['daily', 'weekly', 'monthly', 'yearly'];

const FIELDS = [
  { name: 'sign', type: 'select', options: SIGNS },
  { name: 'period', type: 'select', options: PERIODS },
  { name: 'period_key', help: 'daily 2026-12-12 · weekly 2026-W50 · monthly 2026-12' },
  { name: 'text', type: 'bilingualText' },
  { name: 'love', type: 'number', help: '0–100' },
  { name: 'career', type: 'number' },
  { name: 'health', type: 'number' },
  { name: 'luck', type: 'number' },
];

function BulkUpsert({ onDone }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(true)}>
        Bulk upsert
      </button>
      {open && (
        <Drawer title="Bulk upsert horoscopes (JSON)" onClose={() => setOpen(false)}>
          <p className="muted">Array of {'{ sign, period, period_key, text: {en,hi}, love, career, health, luck }'}. Existing (sign, period, period_key) rows are updated.</p>
          <RecordForm
            fields={[{ name: 'items', type: 'json', rows: 18, default: '[]' }]}
            submitLabel="Upsert"
            onSubmit={async ({ items }) => {
              if (!Array.isArray(items)) throw new Error('Expected a JSON array.');
              const res = await admin.bulkUpsertHoroscopes(items);
              onDone();
              return res;
            }}
          />
        </Drawer>
      )}
    </>
  );
}

export default function HoroscopesPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Horoscopes',
        noun: 'horoscope',
        defaultFilters: { sign: '', period: 'daily' },
        filters: [
          { name: 'sign', type: 'select', options: opt(...SIGNS) },
          { name: 'period', type: 'select', options: opt(...PERIODS) },
        ],
        list: (f) => admin.listHoroscopes(f),
        prefer: ['id', 'sign', 'period', 'period_key', 'text', 'love', 'career', 'health', 'luck'],
        fields: FIELDS,
        create: (b) => admin.createHoroscope(b),
        update: (row, b) => admin.updateHoroscope({ id: row.id, ...b }),
        remove: (row) => admin.deleteHoroscope(row.id),
        headExtra: (reload) => <BulkUpsert onDone={reload} />,
      }}
    />
  );
}
