'use client';

import * as admin from '@/lib/services/admin';
import { CrudSection, ActionForm, JsonView, useAction, Status } from '@/components/admin/kit';
import s from '../admin.module.css';

function CampaignActions({ row, reload }) {
  const act = useAction();
  const go = async (fn, msg, ask) => {
    if (ask && !confirm(ask)) return;
    if (await act.run(fn, msg)) reload();
  };
  return (
    <>
      <section className={s.actionBox}>
        <h3>Send</h3>
        <div className={s.row}>
          <button type="button" className="btn btn-primary btn-sm" disabled={act.busy} onClick={() => go(() => admin.sendCampaignNow(row.id), 'Sending started.', `Send campaign ${row.id} to all active subscribers now?`)}>
            Send now
          </button>
          <button type="button" className="btn btn-ghost btn-sm" disabled={act.busy} onClick={() => go(() => admin.unscheduleCampaign(row.id), 'Unscheduled.')}>
            Unschedule
          </button>
        </div>
        <Status error={act.error} msg={act.msg} />
      </section>
      <ActionForm
        title="Schedule"
        record={row}
        fields={[{ name: 'scheduled_at', type: 'datetime' }]}
        submitLabel="Schedule"
        onSubmit={async ({ scheduled_at }) => {
          if (!scheduled_at) throw new Error('Pick a date and time (YYYY-MM-DD HH:MM).');
          const res = await admin.scheduleCampaign(row.id, scheduled_at);
          reload();
          return res;
        }}
      />
    </>
  );
}

export default function CampaignsPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Newsletter campaigns',
        noun: 'campaign',
        list: () => admin.listCampaigns(),
        prefer: ['id', 'subject', 'status', 'scheduled_at', 'sent_at', 'recipients', 'created_at'],
        fields: [
          { name: 'subject', type: 'bilingual' },
          { name: 'body', type: 'bilingualText', help: 'HTML allowed' },
        ],
        create: (b) => admin.createCampaign(b),
        update: (row, b) => admin.updateCampaign({ id: row.id, ...b }),
        remove: (row) => admin.deleteCampaign(row.id),
        detail: (row, reload) => (
          <>
            <JsonView value={row} />
            <CampaignActions row={row} reload={reload} />
          </>
        ),
      }}
    />
  );
}
