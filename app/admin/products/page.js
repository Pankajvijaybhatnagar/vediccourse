'use client';

import { useState } from 'react';
import * as admin from '@/lib/services/admin';
import { CrudSection, Drawer, RecordForm, JsonView, useLoad, Status, opt } from '@/components/admin/kit';

const PLANETS = 'sun, moon, mars, mercury, jupiter, venus, saturn, rahu, ketu';

const FIELDS = [
  { name: 'slug', required: true },
  { name: 'type', type: 'select', options: ['ratna', 'upratna'] },
  { name: 'unit', type: 'select', options: ['ratti', 'carat'] },
  { name: 'low', type: 'number', help: '₹ per unit, market low' },
  { name: 'high', type: 'number', help: '₹ per unit, market high' },
  { name: 'estimated', type: 'bool' },
  { name: 'name', type: 'bilingual' },
  { name: 'planets', type: 'list', help: PLANETS },
  { name: 'substitute', help: 'upratna only: slug of its main ratna' },
  { name: 'origin', type: 'bilingual' },
  { name: 'about', type: 'bilingualText' },
  { name: 'highlight', type: 'bilingual' },
  { name: 'tint', help: '#hex, used when there is no image' },
  { name: 'image', help: 'image path / URL (or choose a file below)' },
  { name: 'imageFile', label: 'Image file (sends multipart)', type: 'file', accept: 'image/*' },
  { name: 'active', type: 'bool', default: true },
  { name: 'in_stock', type: 'bool', default: true },
  { name: 'sort_order', type: 'number' },
];

function ImportProducts({ onDone }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(true)}>
        Bulk import
      </button>
      {open && (
        <Drawer title="Import products (JSON)" onClose={() => setOpen(false)}>
          <p className="muted">Paste an array of products, e.g. [{'{'}&quot;slug&quot;:&quot;manikya-ruby&quot;,&quot;type&quot;:&quot;ratna&quot;,&quot;planets&quot;:[&quot;sun&quot;],&quot;name&quot;:{'{'}&quot;en&quot;:&quot;Ruby&quot;,&quot;hi&quot;:&quot;माणिक्य&quot;{'}'},&quot;unit&quot;:&quot;ratti&quot;,&quot;low&quot;:2000,&quot;high&quot;:50000{'}'}]</p>
          <RecordForm
            fields={[{ name: 'products', type: 'json', rows: 16, default: '[]' }]}
            submitLabel="Import"
            onSubmit={async ({ products }) => {
              const list = Array.isArray(products) ? products : products?.products;
              if (!Array.isArray(list)) throw new Error('Expected a JSON array of products.');
              const res = await admin.importProducts(list);
              onDone();
              return res;
            }}
          />
        </Drawer>
      )}
    </>
  );
}

function ProductDetail({ row }) {
  const full = useLoad(() => admin.getProduct(row.slug), [row.slug]);
  return (
    <>
      <Status loading={full.loading} error={full.error} />
      <JsonView value={full.data || row} />
    </>
  );
}

const save = (body, files, id) => {
  if (files.imageFile) return admin.saveProductWithImage(id ? { id, ...body } : body, files.imageFile);
  return id ? admin.updateProduct({ id, ...body }) : admin.createProduct(body);
};

export default function ProductsPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Products',
        noun: 'product',
        idOf: (r) => r.slug ?? r.id,
        defaultFilters: { active: '' },
        filters: [{ name: 'active', type: 'select', options: opt(['1', 'Active'], ['0', 'Inactive']).map((o) => (Array.isArray(o) ? o : [o, 'Any'])) }],
        list: (f) => admin.listProducts(f),
        prefer: ['id', 'slug', 'type', 'name', 'planets', 'unit', 'low', 'high', 'active', 'in_stock'],
        fields: FIELDS,
        create: (b, files) => save(b, files),
        update: (row, b, files) => save(row.slug && !b.slug ? { ...b, slug: row.slug } : b, files, row.id),
        remove: (row) => admin.deleteProduct(row.id),
        detail: (row) => <ProductDetail row={row} />,
        headExtra: (reload) => <ImportProducts onDone={reload} />,
      }}
    />
  );
}
