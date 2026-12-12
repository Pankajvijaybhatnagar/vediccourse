import ResetPasswordForm from './ResetPasswordForm';

export const metadata = {
  title: 'Reset password · पासवर्ड रीसेट',
  robots: { index: false, follow: false },
};

const one = (v) => (Array.isArray(v) ? v[0] : v) || '';

export default async function ResetPasswordPage({ searchParams }) {
  const sp = await searchParams;
  const email = one(sp?.email).slice(0, 254);
  const otp = one(sp?.otp || sp?.code).replace(/\D/g, '').slice(0, 8);
  return <ResetPasswordForm email={email} otp={otp} />;
}
