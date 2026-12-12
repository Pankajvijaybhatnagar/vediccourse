'use client';

import { useState } from 'react';
import { Cloud, CloudOff, ShieldCheck, Trash2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useLang } from '@/lib/i18n';
import useManobalSync from '@/lib/manobal/useManobalSync';
import { deleteAllManobal } from '@/lib/services/manobal';
import styles from './tools.module.css';

/**
 * Opt-in switch for keeping Manobal notes in the account (PATCH /account/preferences { manobal_sync }),
 * plus "delete everything synced" (DELETE /account/manobal/delete-all).
 */
export default function SyncSettings() {
  const { t } = useLang();
  const { user, openSignIn } = useAuth();
  const { on, ready, setSync } = useManobalSync();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const toggle = async (value) => {
    setBusy(true);
    setMsg(null);
    try {
      await setSync(value);
      setMsg(value ? { en: 'Sync is on. Your Manobal notes will now be saved to your account.', hi: 'सिंक चालू है। आपके मनोबल नोट्स अब आपके खाते में सहेजे जाएँगे।' } : { en: 'Sync is off. New notes stay only on this device. Data already in your account stays there until you delete it below.', hi: 'सिंक बंद है। नए नोट्स केवल इस उपकरण पर रहेंगे। खाते में पहले से सहेजा डेटा तब तक रहेगा जब तक आप नीचे से हटा न दें।' });
    } catch {
      setMsg({ en: 'Could not change the setting. Please try again.', hi: 'सेटिंग नहीं बदली जा सकी। कृपया पुनः प्रयास करें।' });
    } finally {
      setBusy(false);
    }
  };

  const wipe = async () => {
    if (!window.confirm(t({ en: 'Delete ALL Manobal data saved in your account? Notes on this device are not touched. This cannot be undone.', hi: 'आपके खाते में सहेजा गया सारा मनोबल डेटा हटाएँ? इस उपकरण के नोट्स नहीं हटेंगे। इसे वापस नहीं लाया जा सकता।' }))) return;
    setBusy(true);
    setMsg(null);
    try {
      await deleteAllManobal();
      setMsg({ en: 'All Manobal data in your account was deleted.', hi: 'आपके खाते का सारा मनोबल डेटा हटा दिया गया।' });
    } catch {
      setMsg({ en: 'Could not delete. Please try again.', hi: 'हटाया नहीं जा सका। कृपया पुनः प्रयास करें।' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.tool} style={{ marginTop: 16 }}>
      <h4 className={styles.toolTitle}>
        {on ? <Cloud size={18} aria-hidden="true" /> : <CloudOff size={18} aria-hidden="true" />} {t({ en: 'Where your notes are kept', hi: 'आपके नोट्स कहाँ रखे जाते हैं' })}
      </h4>
      <p className={styles.toolNote}>
        {on
          ? t({
              en: 'Sync is ON: your journal, mood, gratitude, reflections, focus sessions and chapter progress are kept on this device and, encrypted, in your VedicDhaam account so they appear on your other devices. Our team cannot read them, and they are never used for analytics. Self-check (screening) answers are never sent.',
              hi: 'सिंक चालू है: आपकी डायरी, मनोदशा, कृतज्ञता, चिंतन, एकाग्रता सत्र और अध्याय-प्रगति इस उपकरण पर और एन्क्रिप्टेड रूप में आपके वैदिकधाम खाते में रखी जाती है ताकि दूसरे उपकरणों पर भी दिखे। हमारी टीम इन्हें नहीं पढ़ सकती और इनका उपयोग विश्लेषण में नहीं होता। स्व-जाँच के उत्तर कभी नहीं भेजे जाते।',
            })
          : t({
              en: 'Sync is OFF (default): everything you write in Manobal stays only in this browser and is never sent anywhere. Turn sync on if you want your notes on all your devices — they are then stored encrypted in your account.',
              hi: 'सिंक बंद है (डिफ़ॉल्ट): मनोबल में आप जो भी लिखते हैं, वह केवल इसी ब्राउज़र में रहता है और कहीं नहीं भेजा जाता। यदि आप अपने नोट्स सभी उपकरणों पर चाहते हैं तो सिंक चालू करें — तब वे आपके खाते में एन्क्रिप्टेड रूप में रखे जाते हैं।',
            })}
      </p>
      <div className={styles.toolActions}>
        {!user ? (
          <button type="button" className="btn btn-ghost" onClick={() => openSignIn()}>
            <Cloud size={16} /> {t({ en: 'Sign in to enable sync', hi: 'सिंक के लिए साइन इन करें' })}
          </button>
        ) : (
          <>
            <button type="button" className={on ? 'btn btn-ghost' : 'btn btn-primary'} disabled={busy || !ready} onClick={() => toggle(!on)} aria-pressed={on}>
              {on ? <CloudOff size={16} /> : <Cloud size={16} />} {on ? t({ en: 'Turn sync off', hi: 'सिंक बंद करें' }) : t({ en: 'Turn sync on', hi: 'सिंक चालू करें' })}
            </button>
            <button type="button" className="btn btn-ghost" disabled={busy} onClick={wipe}>
              <Trash2 size={16} /> {t({ en: 'Delete all synced Manobal data', hi: 'सिंक किया गया सारा मनोबल डेटा हटाएँ' })}
            </button>
          </>
        )}
      </div>
      {msg && (
        <p className={styles.toolNote} role="status">
          <ShieldCheck size={14} aria-hidden="true" /> {t(msg)}
        </p>
      )}
    </div>
  );
}
