'use client';

import * as admin from '@/lib/services/admin';
import { CrudSection } from '@/components/admin/kit';

const FIELDS = [
  { name: 'plan_key', help: 'essential | signature | matching | …' },
  { name: 'name', type: 'bilingual' },
  { name: 'price', type: 'number', help: '₹, whole rupees' },
  { name: 'duration_min', type: 'number' },
  { name: 'features', type: 'json', help: 'array, e.g. [{"en":"…","hi":"…"}]', default: '[]' },
  { name: 'popular', type: 'bool' },
  { name: 'active', type: 'bool', default: true },
  { name: 'sort_order', type: 'number' },
];

export default function PlansPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Consultation plans',
        noun: 'plan',
        list: () => admin.listPlans(),
        prefer: ['id', 'plan_key', 'key', 'name', 'price', 'duration_min', 'popular', 'active', 'sort_order'],
        fields: FIELDS,
        create: (b) => admin.createPlan(b),
        update: (row, b) => admin.updatePlan({ id: row.id, ...b }),
        remove: (row) => admin.deletePlan(row.id),
      }}
    />
  );
}
