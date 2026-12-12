import AccountClient from './AccountClient';

export const metadata = {
  title: 'My account · मेरा खाता',
  robots: { index: false, follow: false },
};

const TABS = ['profile', 'security', 'bookings', 'orders', 'kundlis', 'saved', 'readings', 'following'];

export default async function AccountPage({ searchParams }) {
  const sp = await searchParams;
  const tab = Array.isArray(sp?.tab) ? sp.tab[0] : sp?.tab;
  return <AccountClient initialTab={TABS.includes(tab) ? tab : 'profile'} />;
}
