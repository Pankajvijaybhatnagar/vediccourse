'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { updatePassword } from '@/lib/services/auth';
import { useLang } from '@/lib/i18n';
import { PasswordInput } from '@/components/auth/EmailAuthForm';
import PasswordStrength, { isStrongPassword } from '@/components/auth/PasswordStrength';
import { authErrorMessage } from '@/components/auth/errors';
import styles from '../login/login.module.css';

/**
 * Step 2 of the password reset: the code emailed by POST /auth/forgot-password plus a new password,
 * sent to POST /auth/update-password { email, otp, new_password }.
 */
export function NewPasswordForm({ email: initialEmail = '', otp: initialOtp = '', onDone, lockEmail = false }) {
  const { t } = useLang();
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState(initialOtp);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError({ en: 'Enter a valid email address.', hi: 'कृपया सही ईमेल दर्ज करें।' });
      return;
    }
    if (!/^\d{4,8}$/.test(otp)) {
      setError({ en: 'Enter the code from your email.', hi: 'ईमेल में आया कोड दर्ज करें।' });
      return;
    }
    if (!isStrongPassword(password)) {
      setError({ en: 'Choose a password that meets all the rules.', hi: 'ऐसा पासवर्ड चुनें जो सभी नियमों को पूरा करे।' });
      return;
    }
    if (password !== confirm) {
      setError({ en: 'Passwords do not match.', hi: 'पासवर्ड मेल नहीं खाते।' });
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await updatePassword({ email: email.trim(), otp, newPassword: password });
      onDone?.();
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      {!lockEmail && (
        <>
          <label htmlFor="rp-email">{t({ en: 'Email', hi: 'ईमेल' })}</label>
          <input id="rp-email" type="email" autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </>
      )}
      <label htmlFor="rp-otp">{t({ en: 'Code from email', hi: 'ईमेल में आया कोड' })}</label>
      <input
        id="rp-otp"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={8}
        className="input"
        value={otp}
        autoFocus={lockEmail}
        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 8))}
      />
      <label htmlFor="rp-password">{t({ en: 'New password', hi: 'नया पासवर्ड' })}</label>
      <PasswordInput id="rp-password" value={password} onChange={setPassword} autoComplete="new-password" describedBy="rp-rules" />
      <PasswordStrength password={password} id="rp-rules" />
      <label htmlFor="rp-confirm">{t({ en: 'Confirm password', hi: 'पासवर्ड की पुष्टि करें' })}</label>
      <PasswordInput id="rp-confirm" value={confirm} onChange={setConfirm} autoComplete="new-password" invalid={Boolean(confirm) && confirm !== password} />
      {error && (
        <p className="error-text" role="alert">
          {t(error)}
        </p>
      )}
      <button className="btn btn-primary btn-block btn-lg" disabled={busy}>
        {busy ? t({ en: 'Saving…', hi: 'सहेजा जा रहा है…' }) : t({ en: 'Reset password', hi: 'पासवर्ड रीसेट करें' })}
      </button>
    </form>
  );
}

export function ResetDone() {
  const { t } = useLang();
  return (
    <div className={styles.notice} role="status">
      <CheckCircle2 size={48} aria-hidden="true" />
      <p>{t({ en: 'Your password has been reset. Please sign in with the new password.', hi: 'आपका पासवर्ड रीसेट हो गया है। कृपया नए पासवर्ड से साइन इन करें।' })}</p>
      <Link href="/login?mode=email" className="btn btn-primary">
        {t({ en: 'Sign in', hi: 'साइन इन करें' })}
      </Link>
    </div>
  );
}

export default function ResetPasswordForm({ email, otp }) {
  const { t } = useLang();
  const [done, setDone] = useState(false);

  return (
    <section className={`${styles.wrap} page-top`}>
      <div className="container">
        <div className={styles.single}>
          <h1>{t({ en: 'Set a new password', hi: 'नया पासवर्ड सेट करें' })}</h1>
          {done ? (
            <ResetDone />
          ) : (
            <>
              <NewPasswordForm email={email} otp={otp} onDone={() => setDone(true)} />
              <p className={styles.back}>
                <Link href="/forgot-password">{t({ en: 'Need a code? Request one', hi: 'कोड चाहिए? मँगाएँ' })}</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
