import UnsubscribeClient from './UnsubscribeClient';

export const metadata = {
  title: 'Unsubscribe · सदस्यता समाप्त करें',
  robots: { index: false, follow: false },
};

export default async function UnsubscribePage({ searchParams }) {
  const sp = await searchParams;
  const token = Array.isArray(sp?.token) ? sp.token[0] : sp?.token;
  return <UnsubscribeClient token={typeof token === 'string' && token.length <= 200 ? token : ''} />;
}
