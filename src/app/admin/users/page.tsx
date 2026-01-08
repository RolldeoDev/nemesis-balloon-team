// ========================================
// Salt Lake Soaring - Users Management Page
// ========================================

import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getUsers } from '@/lib/services/users';
import UsersClient from './UsersClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'User Management',
};

export default async function UsersPage() {
  const session = await auth();

  // Double-check admin role at page level
  if (!session?.user || session.user.role !== 'admin') {
    redirect('/admin');
  }

  const users = await getUsers();
  return <UsersClient initialUsers={users} currentUserId={session.user.id} />;
}
