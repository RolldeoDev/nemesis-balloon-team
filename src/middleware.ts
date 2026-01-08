// ========================================
// Salt Lake Soaring - Route Middleware
// ========================================
// Uses edge-compatible auth config (no Prisma/bcrypt)

import NextAuth from 'next-auth';
import { authConfig } from '@/lib/auth.config';

const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  matcher: ['/admin/:path*'],
};
