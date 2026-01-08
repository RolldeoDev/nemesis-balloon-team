// ========================================
// Salt Lake Soaring - Gallery API
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getGalleryImages,
  createGalleryImage,
  type CreateGalleryImageData,
} from '@/lib/services/gallery';
import { invalidateCache, CACHE_TAGS } from '@/lib/cache';

/**
 * GET /api/admin/gallery
 * List all gallery images, optionally filtered by category
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;

    const images = await getGalleryImages(category);
    return NextResponse.json(images);
  } catch (error) {
    console.error('Error fetching gallery images:', error);
    return NextResponse.json(
      { error: 'Failed to fetch gallery images' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/gallery
 * Create a new gallery image
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { imageId, title, alt, category, featured, sortOrder } = body;

    // Validate required fields
    if (!imageId || typeof imageId !== 'string' || imageId.trim() === '') {
      return NextResponse.json(
        { error: 'Image ID is required' },
        { status: 400 }
      );
    }

    if (!alt || typeof alt !== 'string' || alt.trim() === '') {
      return NextResponse.json(
        { error: 'Alt text is required' },
        { status: 400 }
      );
    }

    if (!category || typeof category !== 'string' || category.trim() === '') {
      return NextResponse.json(
        { error: 'Category is required' },
        { status: 400 }
      );
    }

    const data: CreateGalleryImageData = {
      imageId: imageId.trim(),
      alt: alt.trim(),
      category: category.trim(),
      title: title && typeof title === 'string' ? title.trim() : undefined,
      featured: typeof featured === 'boolean' ? featured : undefined,
      sortOrder: typeof sortOrder === 'number' ? sortOrder : undefined,
    };

    const galleryImage = await createGalleryImage(data);
    invalidateCache([CACHE_TAGS.GALLERY]);
    return NextResponse.json(galleryImage, { status: 201 });
  } catch (error) {
    console.error('Error creating gallery image:', error);
    return NextResponse.json(
      { error: 'Failed to create gallery image' },
      { status: 500 }
    );
  }
}
