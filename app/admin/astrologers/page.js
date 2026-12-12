'use client';

import * as admin from '@/lib/services/admin';
import { CrudSection } from '@/components/admin/kit';

const FIELDS = [
  { name: 'name', type: 'bilingual' },
  { name: 'title', type: 'bilingual' },
  { name: 'bio', type: 'bilingualText' },
  { name: 'skills', type: 'list', help: 'counseling, palm, tantra, shastra, jyotish, karmkand, prashna, vastu' },
  { name: 'languages', type: 'list', help: 'hi, en, …' },
  { name: 'hue', type: 'number', help: '0–360 avatar colour' },
  { name: 'photo_url', help: 'optional; upload via Upload file → astrologers' },
  { name: 'experience_years', type: 'number' },
  { name: 'rating', type: 'number' },
  { name: 'reviews', type: 'number' },
  { name: 'is_online', type: 'bool' },
  { name: 'active', type: 'bool', default: true },
  { name: 'sort_order', type: 'number' },
];

export default function AstrologersPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Astrologers',
        noun: 'astrologer',
        list: () => admin.listAstrologers(),
        prefer: ['id', 'name', 'name_en', 'title', 'skills', 'rating', 'is_online', 'active', 'sort_order'],
        fields: FIELDS,
        create: (b) => admin.createAstrologer(b),
        update: (row, b) => admin.updateAstrologer({ id: row.id, ...b }),
        remove: (row) => admin.deleteAstrologer(row.id),
      }}
    />
  );
}
