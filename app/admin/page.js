'use client';

import { useState } from 'react';
import * as admin from '@/lib/services/admin';
import { useLoad, Status, PageHead, Filters, JsonView, DataTable, cellText } from '@/components/admin/kit';
import s from './admin.module.css';

const iso = (d) => d.toISOString().slice(0, 10);
const defaults = () => {
  const to = new Date();
  const from = new Date(Date.now() - 30 * 864e5);
  return { from: iso(from), to: iso(to) };
};

export default function AdminDashboard() {
  const [range, setRange] = useState(defaults);
  const { loading, error, data, reload } = useLoad(() => admin.dashboard(range), [range.from, range.to]);
  const scalars = data && typeof data === 'object' ? Object.entries(data).filter(([, v]) => v === null || typeof v !== 'object') : [];
  const nested = data && typeof data === 'object' ? Object.entries(data).filter(([, v]) => v && typeof v === 'object') : [];

  return (
    <div>
      <PageHead title="Dashboard">
        <button type="button" className="btn btn-ghost btn-sm" onClick={reload}>
          Refresh
        </button>
      </PageHead>
      <Filters
        fields={[
          { name: 'from', type: 'date' },
          { name: 'to', type: 'date' },
        ]}
        value={range}
        onChange={setRange}
      />
      <Status loading={loading} error={error} />
      {!loading && !error && data && (
        <>
          {scalars.length > 0 && (
            <div className={s.cards}>
              {scalars.map(([k, v]) => (
                <div key={k} className={s.stat}>
                  <b>{cellText(v)}</b>
                  <span>{k.replace(/_/g, ' ')}</span>
                </div>
              ))}
            </div>
          )}
          {nested.map(([k, v]) => (
            <section key={k} style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: '1.1rem' }}>{k.replace(/_/g, ' ')}</h2>
              {Array.isArray(v) ? <DataTable data={v} /> : Object.values(v).every((x) => x === null || typeof x !== 'object') ? (
                <div className={s.cards}>
                  {Object.entries(v).map(([kk, vv]) => (
                    <div key={kk} className={s.stat}>
                      <b>{cellText(vv)}</b>
                      <span>{kk.replace(/_/g, ' ')}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <JsonView value={v} />
              )}
            </section>
          ))}
        </>
      )}
    </div>
  );
}
