// ========================================
// Salt Lake Soaring - Admin Layout
// ========================================

import { auth } from '@/lib/auth';
import AdminShell from './AdminShell';
import ToastProvider from '@/components/admin/ToastProvider';

export const metadata = {
  title: {
    default: 'Admin',
    template: '%s | Salt Lake Soaring Admin',
  },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  // If no session (login page or unauthorized), render children without shell
  // Middleware handles redirecting unauthorized users from protected routes
  if (!session?.user) {
    return <>{children}</>;
  }

  // Authenticated users get the full admin shell
  return (
    <ToastProvider>
      <AdminShell user={session.user}>{children}</AdminShell>
    </ToastProvider>
  );
}
