import AdminShell from '@/components/admin/AdminShell';

export const metadata = {
  title: { default: 'Admin · VedicDhaam', template: '%s · Admin · VedicDhaam' },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
