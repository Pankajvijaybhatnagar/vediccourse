'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { extractTokens } from '@/lib/api';
import { login, register as registerAccount, sendEmailOtp, verifyEmailOtp } from '@/lib/services/auth';
import { useLang } from '@/lib/i18n';
import PasswordStrength, { isStrongPassword } from './PasswordStrength';
import { authErrorMessage } from './errors';
import styles from './auth.module.css';

const EMAIL_RX = /^\S+@\S+\.\S+$/;

export function PasswordInput({ id, value, onChange, autoComplete, invalid, describedBy, placeholder }) {
  const { t } = useLang();
  const [show, setShow] = useState(false);
  return (
    <div className={styles.pwWrap}>
      <input
        id={id}
        type={show ? 'text' : 'password'}
        className={`input ${invalid ? 'invalid' : ''}`}
        autoComplete={autoComplete}
        value={value}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        maxLength={128}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        className={styles.pwToggle}
        onClick={() => setShow((s) => !s)}
        aria-label={show ? t({ en: 'Hide password', hi: 'पासवर्ड छिपाएँ' }) : t({ en: 'Show password', hi: 'पासवर्ड दिखाएँ' })}
        aria-pressed={show}
      >
        {show ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  );
}

/**
 * Email sign-in and registration. `mode` is 'signin' | 'register'.
 * Calls onAuthenticated(data) with the /auth/login or /auth/register response data.
 * If the backend wants the email verified first (no tokens after register, or an *_NOT_VERIFIED error on login),
 * a 6-digit code is sent with POST /auth/send-otp and checked with POST /auth/verify-otp, then the user is signed in.
 */
const needsVerification = (err) => /NOT_VERIFIED|UNVERIFIED|VERIFY/i.test(err?.code || '') || /verif/i.test(err?.message || '');

function VerifyEmailStep({ email, onVerified, onBack }) {
  const { t } = useLang();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);
  const [busy, setBusy] = useState(false);

  const resend = async () => {
    setError(null);
    try {
      await sendEmailOtp(email);
      setInfo({ en: 'A new code has been sent.', hi: 'नया कोड भेज दिया गया है।' });
    } catch (err) {
      setError(authErrorMessage(err));
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\d{4,8}$/.test(otp)) {
      setError({ en: 'Enter the code from your email.', hi: 'ईमेल में आया कोड दर्ज करें।' });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { data } = await verifyEmailOtp(email, otp);
      await onVerified(data);
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <p className={styles.sent}>
        <span>
          {t({ en: 'We sent a verification code to', hi: 'हमने सत्यापन कोड भेजा है' })} <b>{email}</b>
        </span>
        <button type="button" className={styles.linkBtn} onClick={onBack}>
          {t({ en: 'Change', hi: 'बदलें' })}
        </button>
      </p>
      <label htmlFor="auth-email-otp" className={styles.label}>
        {t({ en: 'Verification code', hi: 'सत्यापन कोड' })}
      </label>
      <input
        id="auth-email-otp"
        autoFocus
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={8}
        className={`input ${styles.otp} ${error ? 'invalid' : ''}`}
        value={otp}
        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 8))}
      />
      {info && <p className="muted">{t(info)}</p>}
      {error && (
        <p className="error-text" role="alert">
          {t(error)}
        </p>
      )}
      <button className="btn btn-primary btn-block btn-lg" disabled={busy}>
        {busy ? t({ en: 'Verifying…', hi: 'सत्यापित हो रहा है…' }) : t({ en: 'Verify email', hi: 'ईमेल सत्यापित करें' })}
      </button>
      <p className={styles.resend}>
        <button type="button" className={styles.linkBtn} onClick={resend}>
          {t({ en: "Didn't get it? Resend code", hi: 'कोड नहीं मिला? पुनः भेजें' })}
        </button>
      </p>
    </form>
  );
}
export default function EmailAuthForm({ mode, onModeChange, allowRegister, onAuthenticated, onNavigate }) {
  const { t } = useLang();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const register = mode === 'register';

  // After the email is verified: use the tokens if verify-otp returned them, otherwise sign in with the password.
  const afterVerified = async (data) => {
    if (extractTokens(data || {}).accessToken) return onAuthenticated({ ...data, isNewUser: register });
    const res = await login({ email: email.trim(), password });
    return onAuthenticated({ ...res.data, isNewUser: register });
  };

  const startVerification = async () => {
    try {
      await sendEmailOtp(email.trim());
    } catch {}
    setVerifying(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (register && name.trim().length < 2) next.name = { en: 'Please enter your name.', hi: 'कृपया अपना नाम दर्ज करें।' };
    if (!EMAIL_RX.test(email.trim())) next.email = { en: 'Enter a valid email address.', hi: 'कृपया सही ईमेल दर्ज करें।' };
    if (register ? !isStrongPassword(password) : !password) {
      next.password = register
        ? { en: 'Choose a password that meets all the rules below.', hi: 'ऐसा पासवर्ड चुनें जो नीचे दिए सभी नियमों को पूरा करे।' }
        : { en: 'Enter your password.', hi: 'अपना पासवर्ड दर्ज करें।' };
    }
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      const { data } = register
        ? await registerAccount({ name: name.trim(), email: email.trim(), password })
        : await login({ email: email.trim(), password });
      if (extractTokens(data || {}).accessToken) await onAuthenticated({ ...data, isNewUser: register });
      else await startVerification(); // account created but the email must be verified first
    } catch (err) {
      if (!register && needsVerification(err)) await startVerification();
      else setFormError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (verifying) return <VerifyEmailStep email={email.trim()} onVerified={afterVerified} onBack={() => setVerifying(false)} />;

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      {register && (
        <div className={styles.field}>
          <label htmlFor="auth-name" className={styles.label}>
            {t({ en: 'Full name', hi: 'पूरा नाम' })}
          </label>
          <input
            id="auth-name"
            className={`input ${errors.name ? 'invalid' : ''}`}
            autoComplete="name"
            maxLength={80}
            value={name}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'auth-name-error' : undefined}
            onChange={(e) => setName(e.target.value)}
          />
          {errors.name && (
            <p className="error-text" id="auth-name-error">
              {t(errors.name)}
            </p>
          )}
        </div>
      )}

      <div className={styles.field}>
        <label htmlFor="auth-email" className={styles.label}>
          {t({ en: 'Email', hi: 'ईमेल' })}
        </label>
        <input
          id="auth-email"
          type="email"
          className={`input ${errors.email ? 'invalid' : ''}`}
          autoComplete="email"
          maxLength={254}
          value={email}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'auth-email-error' : undefined}
          onChange={(e) => setEmail(e.target.value)}
        />
        {errors.email && (
          <p className="error-text" id="auth-email-error">
            {t(errors.email)}
          </p>
        )}
      </div>

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label htmlFor="auth-password" className={styles.label}>
            {t({ en: 'Password', hi: 'पासवर्ड' })}
          </label>
          {!register && (
            <Link href="/forgot-password" className={styles.smallLink} onClick={onNavigate}>
              {t({ en: 'Forgot password?', hi: 'पासवर्ड भूल गए?' })}
            </Link>
          )}
        </div>
        <PasswordInput
          id="auth-password"
          value={password}
          onChange={setPassword}
          autoComplete={register ? 'new-password' : 'current-password'}
          invalid={Boolean(errors.password)}
          describedBy={register ? 'auth-pw-rules' : errors.password ? 'auth-password-error' : undefined}
        />
        {errors.password && (
          <p className="error-text" id="auth-password-error">
            {t(errors.password)}
          </p>
        )}
        {register && <PasswordStrength password={password} id="auth-pw-rules" />}
      </div>

      {formError && (
        <p className="error-text" role="alert">
          {t(formError)}
        </p>
      )}

      <button className="btn btn-primary btn-block btn-lg" disabled={busy}>
        {busy
          ? t({ en: 'Please wait…', hi: 'कृपया प्रतीक्षा करें…' })
          : register
            ? t({ en: 'Create account', hi: 'खाता बनाएँ' })
            : t({ en: 'Sign in', hi: 'साइन इन' })}
      </button>

      {allowRegister && (
        <p className={styles.switch}>
          {register ? t({ en: 'Already have an account?', hi: 'पहले से खाता है?' }) : t({ en: 'New to VedicDhaam?', hi: 'वैदिकधाम पर नए हैं?' })}{' '}
          <button type="button" className={styles.linkBtn} onClick={() => onModeChange(register ? 'signin' : 'register')}>
            {register ? t({ en: 'Sign in', hi: 'साइन इन करें' }) : t({ en: 'Create an account', hi: 'खाता बनाएँ' })}
          </button>
        </p>
      )}
    </form>
  );
}
