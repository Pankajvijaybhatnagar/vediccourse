'use client';

import * as admin from '@/lib/services/admin';
import { CrudSection, opt } from '@/components/admin/kit';

const TYPES = ['faq', 'blog', 'hero', 'video', 'news', 'testimonial', 'stat', 'page'];

const FIELDS = [
  { name: 'type', type: 'select', options: TYPES },
  { name: 'slug' },
  { name: 'title', type: 'bilingual' },
  { name: 'body', type: 'bilingualText' },
  { name: 'data', type: 'json', help: 'extra fields as JSON', default: '{}' },
  { name: 'image', help: 'path / URL, or choose a file below' },
  { name: 'imageFile', label: 'Upload image (content folder)', type: 'file', accept: 'image/*' },
  { name: 'sort_order', type: 'number' },
  { name: 'active', type: 'bool', default: true },
];

/** Uploads the chosen image first, then stores its returned path/URL in `image`. */
async function withImage(body, files, oldImage) {
  if (!files.imageFile) return body;
  const res = await admin.uploadFile(files.imageFile, 'content', oldImage || '');
  const d = res?.data || {};
  const url = typeof d === 'string' ? d : d.url || d.path || d.file || d.filename;
  return url ? { ...body, image: url } : body;
}

export default function ContentPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Content',
        noun: 'content item',
        defaultFilters: { type: 'faq' },
        filters: [{ name: 'type', type: 'select', options: opt(...TYPES) }],
        list: (f) => admin.listContent(f),
        prefer: ['id', 'type', 'slug', 'title', 'sort_order', 'active', 'updated_at'],
        fields: FIELDS,
        create: async (b, files) => admin.createContent(await withImage(b, files)),
        update: async (row, b, files) => admin.updateContent({ id: row.id, ...(await withImage(b, files, row.image)) }),
        remove: (row) => admin.deleteContent(row.id),
      }}
    />
  );
}
