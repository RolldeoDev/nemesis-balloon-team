// ========================================
// Salt Lake Soaring - Cache Utilities
// ========================================

import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { revalidateTag } from 'next/cache';

// ========================================
// Cache Tags Constants
// ========================================

export const CACHE_TAGS = {
  // Content entities
  TESTIMONIALS: 'testimonials',
  PILOTS: 'pilots',
  FLEET: 'fleet',
  GALLERY: 'gallery',
  SERVICES: 'services',
  FAQS: 'faqs',
  FAQ_CATEGORIES: 'faq-categories',
  LOCATIONS: 'locations',

  // Settings & Blurbs
  SETTINGS: 'settings',
  BLURBS: 'blurbs',

  // Images
  IMAGES: 'images',
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

// ========================================
// Cache Duration Constants (in seconds)
// ========================================

export const CACHE_DURATIONS = {
  // Settings change rarely - cache longer
  SETTINGS: 3600, // 1 hour

  // Content changes occasionally - moderate cache
  CONTENT: 300, // 5 minutes

  // Gallery/media - moderate cache
  MEDIA: 300, // 5 minutes
} as const;

// ========================================
// Cached Function Wrapper
// ========================================

/**
 * Creates a cached version of a data fetching function.
 * Combines unstable_cache for cross-request caching with React.cache for request deduplication.
 *
 * @param fn - The async function to cache
 * @param keyParts - Unique identifier parts for the cache key
 * @param tags - Cache tags for invalidation
 * @param revalidate - Revalidation time in seconds (default: 300)
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createCachedFn<T extends () => Promise<any>>(
  fn: T,
  keyParts: string[],
  tags: CacheTag[],
  revalidate: number = CACHE_DURATIONS.CONTENT
): T {
  // First, wrap with unstable_cache for cross-request caching
  const unstableCached = unstable_cache(fn, keyParts, {
    tags,
    revalidate,
  });

  // Then wrap with React.cache for request-level deduplication
  // This ensures multiple calls within the same request don't re-execute
  return cache(unstableCached) as unknown as T;
}

// ========================================
// Revalidation Helper
// ========================================

/**
 * Invalidates cache for the specified tags.
 * Call this after successful mutations in API routes.
 *
 * @param tags - Array of cache tags to invalidate
 */
export function invalidateCache(tags: CacheTag[]): void {
  for (const tag of tags) {
    // Next.js 16+ requires a profile (string or { expire?: number })
    // Using expire: 0 to force immediate revalidation
    revalidateTag(tag, { expire: 0 });
  }
}
