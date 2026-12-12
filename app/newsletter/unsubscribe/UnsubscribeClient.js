'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, MailX } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { unsubscribeNewsletter } from '@/lib/services/site';
import { authErrorMessage } from '@/components/auth/errors';
import NewsletterForm from '@/components/NewsletterForm';
import styles from '../../login/login.module.css';

/** One-click unsubscribe link from every newsletter email: GET /newsletter-unsubscribe?token=… */
export default function UnsubscribeClient({ token }) {
  const { t } = useLang();
  const [state, setState] = useState(token ? 'working' : 'invalid'); // working | done | invalid | error
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    unsubscribeNewsletter(token)
      .then(() => alive && setState('done'))
      .catch((err) => {
        if (!alive) return;
        setError(authErrorMessage(err));
        setState(err.status === 404 || err.status === 400 ? 'invalid' : 'error');
      });
    return () => {
      alive = false;
    };
  }, [token]);

  return (
    <section className={`${styles.wrap} page-top`}>
      <div className="container">
        <div className={styles.single}>
          <h1>{t({ en: 'Newsletter', hi: 'न्यूज़लेटर' })}</h1>
          {state === 'working' && <p className="muted">{t({ en: 'Unsubscribing…', hi: 'सदस्यता समाप्त की जा रही है…' })}</p>}
          {state === 'done' && (
            <div className={styles.notice} role="status">
              <CheckCircle2 size={48} aria-hidden="true" />
              <p>{t({ en: 'You have been unsubscribed. You will not receive our weekly emails any more.', hi: 'आपकी सदस्यता समाप्त हो गई है। अब आपको हमारे साप्ताहिक ईमेल नहीं मिलेंगे।' })}</p>
              <p className="muted">{t({ en: 'Changed your mind? Subscribe again:', hi: 'मन बदल गया? फिर से सदस्यता लें:' })}</p>
              <NewsletterForm source="resubscribe" />
            </div>
          )}
          {(state === 'invalid' || state === 'error') && (
            <div className={styles.notice} role="alert">
              <MailX size={48} aria-hidden="true" />
              <p className="error-text">
                {state === 'invalid'
                  ? t({ en: 'This unsubscribe link is invalid or has already been used.', hi: 'यह लिंक अमान्य है या पहले ही उपयोग हो चुका है।' })
                  : t(error || { en: 'Something went wrong. Please try again.', hi: 'कुछ गलत हो गया। कृपया पुनः प्रयास करें।' })}
              </p>
              <Link href="/contact" className="btn btn-ghost">
                {t({ en: 'Contact us', hi: 'संपर्क करें' })}
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
