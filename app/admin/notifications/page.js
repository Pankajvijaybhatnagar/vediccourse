'use client';

import * as admin from '@/lib/services/admin';
import { CrudSection } from '@/components/admin/kit';

const TYPES = ['offer', 'general', 'booking', 'horoscope', 'panchang', 'live', 'system'];

export default function NotificationsAdminPage() {
  return (
    <CrudSection
      cfg={{
        title: 'Notifications',
        noun: 'notification',
        list: () => admin.listSentNotifications(),
        prefer: ['id', 'type', 'title', 'audience', 'href', 'recipients', 'created_at'],
        createFields: [
          { name: 'type', type: 'select', options: TYPES },
          { name: 'title', type: 'bilingual' },
          { name: 'body', type: 'bilingualText' },
          { name: 'href', placeholder: '/ratna-shop or https://…' },
          { name: 'audience', type: 'select', options: [['all', 'All users'], ['user_ids', 'Specific user ids']] },
          { name: 'user_ids', type: 'list', help: 'comma-separated ids (only for specific users)' },
        ],
        fields: [],
        create: (b) => {
          const body = { ...b, user_ids: (b.user_ids || []).map((x) => (/^\d+$/.test(x) ? Number(x) : x)) };
          if (body.audience === 'user_ids' && !body.user_ids.length) throw new Error('Enter at least one user id.');
          if (!confirm(`Broadcast this notification to ${body.audience === 'all' ? 'ALL users' : `${body.user_ids.length} user(s)`}?`)) return null;
          return admin.broadcastNotification(body);
        },
      }}
    />
  );
}
