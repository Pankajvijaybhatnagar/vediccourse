'use client';

import { useState } from 'react';
import { useLang } from '@/lib/i18n';
import { subscribeNewsletter } from '@/lib/services/site';
import { authErrorMessage } from '@/components/auth/errors';
import styles from './Footer.module.css';

/** Footer newsletter: POST /newsletter-subscribe { email, language, source: 'footer' } (idempotent). */
export default function NewsletterForm({ source = 'footer' }) {
  const { t, lang } = useLang();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | error | sending | done | failed
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setStatus('error');
      return;
    }
    setStatus('sending');
    try {
      await subscribeNewsletter({ email: email.trim(), language: lang, source });
      setStatus('done');
      setEmail('');
    } catch (err) {
      setError(authErrorMessage(err));
      setStatus('failed');
    }
  };

  if (status === 'done') {
    return <p className={styles.success}>✦ {t({ en: "You're subscribed! Watch your inbox every Monday.", hi: 'सदस्यता सफल! हर सोमवार अपना इनबॉक्स देखें।' })}</p>;
  }

  return (
    <form className={styles.newsletter} onSubmit={submit} noValidate>
      <label htmlFor="newsletter-email" className={styles.srOnly}>
        {t({ en: 'Email address', hi: 'ईमेल पता' })}
      </label>
      <input
        id="newsletter-email"
        type="email"
        autoComplete="email"
        className={`input ${status === 'error' ? 'invalid' : ''}`}
        placeholder={t({ en: 'Your email', hi: 'आपका ईमेल' })}
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setStatus('idle');
        }}
      />
      <button type="submit" className="btn btn-primary btn-sm" disabled={status === 'sending'}>
        {status === 'sending' ? t({ en: 'Subscribing…', hi: 'हो रहा है…' }) : t({ en: 'Subscribe', hi: 'सब्सक्राइब' })}
      </button>
      {status === 'error' && <span className="error-text">{t({ en: 'Please enter a valid email.', hi: 'कृपया सही ईमेल दर्ज करें।' })}</span>}
      {status === 'failed' && error && (
        <span className="error-text" role="alert">
          {t(error)}
        </span>
      )}
    </form>
  );
}
