'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MailCheck } from 'lucide-react';
import { forgotPassword } from '@/lib/services/auth';
import { NewPasswordForm, ResetDone } from '../reset-password/ResetPasswordForm';
import { useLang } from '@/lib/i18n';
import { authErrorMessage } from '@/components/auth/errors';
import styles from '../login/login.module.css';

export default function ForgotPasswordForm() {
  const { t } = useLang();
  const [email, setEmail] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError({ en: 'Enter a valid email address.', hi: 'कृपया सही ईमेल दर्ज करें।' });
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={`${styles.wrap} page-top`}>
      <div className="container">
        <div className={styles.single}>
          <h1>{t({ en: 'Forgot your password?', hi: 'पासवर्ड भूल गए?' })}</h1>
          {done ? (
            <ResetDone />
          ) : sent ? (
            <>
              <div className={styles.notice} role="status">
                <MailCheck size={40} aria-hidden="true" />
                <p>
                  {t({
                    en: `If an account exists for ${email.trim()}, we have emailed a reset code. Enter it below with your new password. Check your spam folder too.`,
                    hi: `यदि ${email.trim()} से खाता है, तो हमने रीसेट कोड ईमेल किया है। नीचे कोड और नया पासवर्ड दर्ज करें। स्पैम फ़ोल्डर भी देखें।`,
                  })}
                </p>
              </div>
              <NewPasswordForm email={email.trim()} lockEmail onDone={() => setDone(true)} />
              <p className={styles.back}>
                <button type="button" className="btn btn-ghost" onClick={() => setSent(false)}>
                  {t({ en: '← Use a different email', hi: '← दूसरा ईमेल उपयोग करें' })}
                </button>
              </p>
            </>
          ) : (
            <>
              <p className="muted">{t({ en: "Enter your account email and we'll send you a code to set a new password.", hi: 'अपना खाता ईमेल दर्ज करें, हम नया पासवर्ड सेट करने का कोड भेजेंगे।' })}</p>
              <form onSubmit={submit} noValidate>
                <label htmlFor="fp-email">{t({ en: 'Email', hi: 'ईमेल' })}</label>
                <input
                  id="fp-email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  className={`input ${error ? 'invalid' : ''}`}
                  value={email}
                  aria-invalid={Boolean(error)}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {error && (
                  <p className="error-text" role="alert">
                    {t(error)}
                  </p>
                )}
                <button className="btn btn-primary btn-block btn-lg" disabled={busy}>
                  {busy ? t({ en: 'Sending…', hi: 'भेजा जा रहा है…' }) : t({ en: 'Send reset code', hi: 'रीसेट कोड भेजें' })}
                </button>
              </form>
              <p className={styles.back}>
                <Link href="/login?mode=email">{t({ en: '← Back to sign in', hi: '← साइन इन पर वापस' })}</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
