'use client';

import * as admin from '@/lib/services/admin';
import { useLoad, Status, PageHead, RecordForm, JsonView } from '@/components/admin/kit';
import s from '../admin.module.css';

export default function ShopConfigPage() {
  const { loading, error, data, reload } = useLoad(() => admin.getShopConfig(), []);
  const options = data?.options ?? (Array.isArray(data) ? data : undefined);
  return (
    <div>
      <PageHead title="Shop config">
        <button type="button" className="btn btn-ghost btn-sm" onClick={reload}>
          Refresh
        </button>
      </PageHead>
      <Status loading={loading} error={error} />
      {!loading && !error && (
        <>
          <section className={s.actionBox}>
            <h3>Edit options</h3>
            <p className="muted">
              Array of {'{ kind: grade|form|addon, key, label: {en,hi}, price, pos, free_above, active }'}. Sent as PUT /admin/shop-config {'{ options }'}.
            </p>
            <RecordForm
              key={JSON.stringify(options)}
              fields={[{ name: 'options', type: 'json', rows: 20 }]}
              record={{ options: options ?? [] }}
              submitLabel="Save options"
              onSubmit={async ({ options: next }) => {
                const res = await admin.updateShopConfig({ options: next });
                reload();
                return res;
              }}
            />
          </section>
          <h2 style={{ fontSize: '1.1rem', marginTop: 20 }}>Current config</h2>
          <JsonView value={data} />
        </>
      )}
    </div>
  );
}
