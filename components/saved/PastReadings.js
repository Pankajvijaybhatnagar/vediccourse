'use client';

import { listReadings, getReading } from '@/lib/services/userData';
import { useLang } from '@/lib/i18n';
import { SavedList, useSavedList, fmtWhen, pickText } from './Saved';

/**
 * Signed-in user's earlier AI readings (GET /account/readings?type=palm|prashna).
 * onOpen(result, record) receives the stored report / answer.
 */
export default function PastReadings({ type, onOpen }) {
  const { t, lang } = useLang();
  const list = useSavedList(() => listReadings(type), [type]);

  const resultOf = (r) => {
    let v = r?.result ?? r?.report ?? r?.answer ?? r?.data;
    if (typeof v === 'string') {
      try {
        v = JSON.parse(v);
      } catch {
        v = null;
      }
    }
    return v?.report || v?.answer || v;
  };

  const open = async (rec) => {
    let full = rec;
    if (!resultOf(rec)) {
      try {
        const res = await getReading(rec.id);
        full = Array.isArray(res.data) ? res.data[0] : res.data?.reading || res.data;
      } catch {
        return window.alert(t({ en: 'Could not open this reading.', hi: 'यह रीडिंग खुल नहीं सकी।' }));
      }
    }
    const result = resultOf(full);
    if (result) onOpen(result, full);
  };

  const input = (r) => (typeof r.input === 'string' ? (() => { try { return JSON.parse(r.input); } catch { return {}; } })() : r.input || {});

  return (
    <SavedList
      title={type === 'palm' ? { en: 'My earlier palm readings', hi: 'मेरी पिछली हस्त रेखा रीडिंग' } : { en: 'My earlier palm questions', hi: 'मेरे पिछले हस्त रेखा प्रश्न' }}
      list={list}
      getTitle={(r) => input(r).question || input(r).name || pickText(resultOf(r)?.summary, lang) || t(type === 'palm' ? { en: 'Palm reading', hi: 'हस्त रेखा रीडिंग' } : { en: 'Palm question', hi: 'हस्त रेखा प्रश्न' })}
      getSubtitle={(r) => [r.status && r.status !== 'success' && r.status !== 'ok' ? r.status : null, fmtWhen(r.createdAt, lang)].filter(Boolean).join(' · ')}
      onOpen={open}
    />
  );
}
