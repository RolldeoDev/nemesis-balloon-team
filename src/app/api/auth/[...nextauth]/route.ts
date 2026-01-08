// ========================================
// Salt Lake Soaring - NextAuth API Route
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { handlers } from '@/lib/auth';
import { checkMultipleRateLimits, LOGIN_RATE_LIMIT, getClientIp } from '@/lib/rate-limit';

export const { GET } = handlers;

/**
 * POST handler with dual rate limiting for login attempts
 * Rate limits by both IP address AND email to prevent bypass via header spoofing
 */
export async function POST(request: NextRequest) {
  // Only rate limit credential sign-in attempts
  const url = new URL(request.url);
  const isSignIn = url.pathname.includes('/api/auth/callback/credentials');

  if (isSignIn) {
    // Clone request to read body (can only read once)
    const clonedRequest = request.clone();

    try {
      // Try to extract email from form data for email-based rate limiting
      const formData = await clonedRequest.formData();
      const email = formData.get('email')?.toString().toLowerCase() || 'unknown';
      const clientIp = getClientIp(request.headers);

      // Apply BOTH IP-based and email-based rate limiting
      // This prevents bypass via IP spoofing (email limit still applies)
      // and prevents distributed attacks against a single email (IP limit applies)
      const rateLimit = checkMultipleRateLimits([
        { key: `auth-ip:${clientIp}`, config: LOGIN_RATE_LIMIT },
        { key: `auth-email:${email}`, config: LOGIN_RATE_LIMIT },
      ]);

      if (!rateLimit.allowed) {
        const retryAfter = Math.ceil((rateLimit.resetTime - Date.now()) / 1000);
        return NextResponse.json(
          { error: 'Too many login attempts. Please try again later.' },
          {
            status: 429,
            headers: {
              'Retry-After': retryAfter.toString(),
              'X-RateLimit-Remaining': '0',
              'X-RateLimit-Reset': rateLimit.resetTime.toString(),
            },
          }
        );
      }
    } catch {
      // If we can't parse the request, still apply IP-based rate limiting
      const clientIp = getClientIp(request.headers);
      const rateLimit = checkMultipleRateLimits([
        { key: `auth-ip:${clientIp}`, config: LOGIN_RATE_LIMIT },
      ]);

      if (!rateLimit.allowed) {
        const retryAfter = Math.ceil((rateLimit.resetTime - Date.now()) / 1000);
        return NextResponse.json(
          { error: 'Too many login attempts. Please try again later.' },
          {
            status: 429,
            headers: {
              'Retry-After': retryAfter.toString(),
            },
          }
        );
      }
    }
  }

  // Delegate to NextAuth handler
  return handlers.POST(request);
}
