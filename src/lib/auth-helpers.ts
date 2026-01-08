// ========================================
// Salt Lake Soaring - Auth Helper Utilities
// ========================================
// Reusable authorization helpers for API routes

import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

/**
 * Custom error class for authorization failures
 */
export class AuthError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

/**
 * Require authentication for an API route
 * Returns the session if authenticated, throws AuthError otherwise
 *
 * @example
 * export async function GET() {
 *   const session = await requireAuth();
 *   // session.user is guaranteed to exist
 * }
 */
export async function requireAuth() {
  const session = await auth();
  if (!session?.user) {
    throw new AuthError('Unauthorized', 401);
  }
  return session;
}

/**
 * Require admin role for an API route
 * Returns the session if authenticated AND admin, throws AuthError otherwise
 *
 * @example
 * export async function DELETE() {
 *   const session = await requireAdmin();
 *   // session.user.role is guaranteed to be 'admin'
 * }
 */
export async function requireAdmin() {
  const session = await requireAuth();
  // Explicit check for admin role (handles undefined/null safely)
  if (!session.user.role || session.user.role !== 'admin') {
    throw new AuthError('Forbidden: Admin access required', 403);
  }
  return session;
}

/**
 * Handle AuthError and return appropriate NextResponse
 * Use in catch block for consistent error responses
 *
 * @example
 * try {
 *   const session = await requireAdmin();
 *   // ... route logic
 * } catch (error) {
 *   if (error instanceof AuthError) {
 *     return handleAuthError(error);
 *   }
 *   // handle other errors
 * }
 */
export function handleAuthError(error: AuthError): NextResponse {
  return NextResponse.json({ error: error.message }, { status: error.statusCode });
}
