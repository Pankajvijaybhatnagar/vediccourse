'use client';

import * as admin from '@/lib/services/admin';
import { useLoad, Status, PageHead, RecordForm } from '@/components/admin/kit';
import s from '../admin.module.css';

export default function SettingsPage() {
  const { loading, error, data, reload } = useLoad(() => admin.getSettings(), []);
  const settings = data?.settings ?? data ?? {};
  return (
    <div>
      <PageHead title="Settings">
        <button type="button" className="btn btn-ghost btn-sm" onClick={reload}>
          Refresh
        </button>
      </PageHead>
      <Status loading={loading} error={error} />
      {!loading && !error && (
        <section className={s.actionBox}>
          <p className="muted">
            Auth providers, OTP, registration, shop (shipping_fee…), commission_rate, contact info. Only the keys you send are changed (PUT /admin/settings {'{ settings }'}).
          </p>
          <RecordForm
            key={JSON.stringify(settings)}
            fields={[{ name: 'settings', type: 'json', rows: 26 }]}
            record={{ settings }}
            submitLabel="Save settings"
            onSubmit={async ({ settings: next }) => {
              if (!next || typeof next !== 'object' || Array.isArray(next)) throw new Error('Settings must be a JSON object.');
              if (!confirm('Save these settings? They take effect immediately for all users.')) return null;
              const res = await admin.updateSettings(next);
              reload();
              return res;
            }}
          />
        </section>
      )}
    </div>
  );
}
