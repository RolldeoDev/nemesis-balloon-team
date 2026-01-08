// ========================================
// Salt Lake Soaring - Site Settings API
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getAllSettings, setSettings, SETTING_KEYS } from '@/lib/services/settings';
import { prisma } from '@/lib/db';
import { invalidateCache, CACHE_TAGS } from '@/lib/cache';
import { getImageUrl } from '@/lib/image-url';

/**
 * Helper to get image URL from image ID
 */
async function getImageUrlById(imageId: string | undefined): Promise<string> {
  if (!imageId) return '';
  const image = await prisma.image.findUnique({
    where: { id: imageId },
  });
  return image ? getImageUrl(image.filename) ?? '' : '';
}

/**
 * GET /api/admin/settings
 * Get all site settings as key-value pairs
 */
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const settings = await getAllSettings();

    // Resolve hero image URLs from their IDs
    const [heroImageUrl, aboutHeroImageUrl] = await Promise.all([
      getImageUrlById(settings[SETTING_KEYS.HERO_IMAGE_ID]),
      getImageUrlById(settings[SETTING_KEYS.ABOUT_HERO_IMAGE_ID]),
    ]);

    return NextResponse.json({
      ...settings,
      hero_image_url: heroImageUrl,
      about_hero_image_url: aboutHeroImageUrl,
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/settings
 * Batch update site settings (admin only)
 */
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only admins can modify site settings
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();

    // Validate that body is an object with string values
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return NextResponse.json(
        { error: 'Request body must be an object' },
        { status: 400 }
      );
    }

    // Validate all values are strings
    for (const [key, value] of Object.entries(body)) {
      if (typeof value !== 'string') {
        return NextResponse.json(
          { error: `Value for key "${key}" must be a string` },
          { status: 400 }
        );
      }
    }

    await setSettings(body as Record<string, string>);

    // Invalidate both settings and blurbs caches since blurbs are stored as settings
    invalidateCache([CACHE_TAGS.SETTINGS, CACHE_TAGS.BLURBS]);

    // Return the updated settings
    const settings = await getAllSettings();
    return NextResponse.json(settings);
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}
