// ========================================
// Salt Lake Soaring - Rate Limiting Utility
// ========================================
// Simple in-memory rate limiter for protecting authentication endpoints
//
// IMPORTANT LIMITATIONS:
// - Resets on server restart
// - Does not work across multiple server instances (horizontal scaling)
// - For production with multiple instances, consider using Redis-based rate limiting
//
// SECURITY REQUIREMENTS FOR PROXY DEPLOYMENTS:
// IP-based rate limiting can be bypassed if your reverse proxy is not configured correctly.
// Your proxy MUST be configured to:
//   1. Strip any client-provided x-forwarded-for headers, OR
//   2. Overwrite (not append to) the x-forwarded-for header with the true client IP
//
// Common proxy configurations:
// - Vercel: Automatically handles this correctly
// - Cloudflare: Use cf-connecting-ip (handled by getClientIp)
// - nginx: Add "proxy_set_header X-Real-IP $remote_addr;" and strip x-forwarded-for
// - Custom: Ensure your proxy doesn't trust client-provided forwarded headers

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

interface RateLimitConfig {
  /** Maximum number of requests allowed within the window */
  maxRequests: number;
  /** Time window in milliseconds */
  windowMs: number;
}

// In-memory store for rate limit entries
const rateLimitStore = new Map<string, RateLimitEntry>();

// Cleanup old entries periodically (every 5 minutes)
const CLEANUP_INTERVAL = 5 * 60 * 1000;
let lastCleanup = Date.now();

function cleanupExpiredEntries() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL) return;

  lastCleanup = now;
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetTime < now) {
      rateLimitStore.delete(key);
    }
  }
}

/**
 * Check if a request should be rate limited
 * @param key - Unique identifier for the rate limit (e.g., IP address, email)
 * @param config - Rate limit configuration
 * @returns Object with allowed status and remaining requests
 */
export function checkRateLimit(
  key: string,
  config: RateLimitConfig
): { allowed: boolean; remaining: number; resetTime: number } {
  cleanupExpiredEntries();

  const now = Date.now();
  const entry = rateLimitStore.get(key);

  // If no entry or entry has expired, create new entry
  if (!entry || entry.resetTime < now) {
    const newEntry: RateLimitEntry = {
      count: 1,
      resetTime: now + config.windowMs,
    };
    rateLimitStore.set(key, newEntry);
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetTime: newEntry.resetTime,
    };
  }

  // Entry exists and is valid
  if (entry.count >= config.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: entry.resetTime,
    };
  }

  // Increment count
  entry.count++;
  rateLimitStore.set(key, entry);

  return {
    allowed: true,
    remaining: config.maxRequests - entry.count,
    resetTime: entry.resetTime,
  };
}

// Pre-configured rate limiters for common use cases

/**
 * Rate limiter for login attempts
 * 5 attempts per 15 minutes per IP/email
 */
export const LOGIN_RATE_LIMIT: RateLimitConfig = {
  maxRequests: 5,
  windowMs: 15 * 60 * 1000, // 15 minutes
};

/**
 * Rate limiter for user creation
 * 10 creations per hour per admin
 */
export const USER_CREATION_RATE_LIMIT: RateLimitConfig = {
  maxRequests: 10,
  windowMs: 60 * 60 * 1000, // 1 hour
};

/**
 * Get client IP from request headers
 * Works with common proxy setups (Vercel, Cloudflare, nginx)
 *
 * SECURITY NOTE: When behind a trusted proxy, use the LAST IP in x-forwarded-for
 * as that's the one your proxy added (the first can be spoofed by the client).
 * For production, configure your reverse proxy to strip/overwrite client-provided headers.
 */
export function getClientIp(headers: Headers): string {
  // Cloudflare provides the true client IP directly (most reliable if using CF)
  const cfConnectingIp = headers.get('cf-connecting-ip');
  if (cfConnectingIp) {
    return cfConnectingIp;
  }

  // x-real-ip is typically set by nginx and represents the client IP
  const realIp = headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }

  // x-forwarded-for can contain multiple IPs: client, proxy1, proxy2...
  // The LAST IP is added by your trusted proxy and is harder to spoof
  // (Only fully trustworthy if your proxy strips client-provided x-forwarded-for)
  const forwardedFor = headers.get('x-forwarded-for');
  if (forwardedFor) {
    const ips = forwardedFor.split(',').map(ip => ip.trim());
    // Use the last IP (added by your trusted proxy)
    // If you're behind multiple proxies, you may need to adjust this
    return ips[ips.length - 1];
  }

  // Fallback - in development this may be undefined
  return 'unknown';
}

/**
 * Check multiple rate limits and return the most restrictive result
 * Used to combine IP-based and identifier-based rate limiting
 */
export function checkMultipleRateLimits(
  checks: Array<{ key: string; config: RateLimitConfig }>
): { allowed: boolean; remaining: number; resetTime: number } {
  let mostRestrictive = { allowed: true, remaining: Infinity, resetTime: 0 };

  for (const { key, config } of checks) {
    const result = checkRateLimit(key, config);

    if (!result.allowed) {
      // If any check fails, return immediately
      return result;
    }

    // Track the most restrictive (lowest remaining)
    if (result.remaining < mostRestrictive.remaining) {
      mostRestrictive = result;
    }
  }

  return mostRestrictive;
}
