// ========================================
// Salt Lake Soaring - Gallery Image API
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getGalleryImage,
  updateGalleryImage,
  deleteGalleryImage,
  type UpdateGalleryImageData,
} from '@/lib/services/gallery';
import { invalidateCache, CACHE_TAGS } from '@/lib/cache';

type RouteParams = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/admin/gallery/[id]
 * Get a single gallery image by ID
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const galleryImage = await getGalleryImage(id);

    if (!galleryImage) {
      return NextResponse.json(
        { error: 'Gallery image not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(galleryImage);
  } catch (error) {
    console.error('Error fetching gallery image:', error);
    return NextResponse.json(
      { error: 'Failed to fetch gallery image' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/gallery/[id]
 * Update a gallery image
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { imageId, title, alt, category, featured, sortOrder } = body;

    const data: UpdateGalleryImageData = {};

    if (imageId !== undefined) {
      if (typeof imageId !== 'string' || imageId.trim() === '') {
        return NextResponse.json(
          { error: 'Image ID cannot be empty' },
          { status: 400 }
        );
      }
      data.imageId = imageId.trim();
    }

    if (title !== undefined) {
      if (title !== null && typeof title !== 'string') {
        return NextResponse.json(
          { error: 'Title must be a string' },
          { status: 400 }
        );
      }
      data.title = title?.trim();
    }

    if (alt !== undefined) {
      if (typeof alt !== 'string' || alt.trim() === '') {
        return NextResponse.json(
          { error: 'Alt text cannot be empty' },
          { status: 400 }
        );
      }
      data.alt = alt.trim();
    }

    if (category !== undefined) {
      if (typeof category !== 'string' || category.trim() === '') {
        return NextResponse.json(
          { error: 'Category cannot be empty' },
          { status: 400 }
        );
      }
      data.category = category.trim();
    }

    if (featured !== undefined) {
      if (typeof featured !== 'boolean') {
        return NextResponse.json(
          { error: 'Featured must be a boolean' },
          { status: 400 }
        );
      }
      data.featured = featured;
    }

    if (sortOrder !== undefined) {
      if (typeof sortOrder !== 'number') {
        return NextResponse.json(
          { error: 'Sort order must be a number' },
          { status: 400 }
        );
      }
      data.sortOrder = sortOrder;
    }

    const galleryImage = await updateGalleryImage(id, data);
    invalidateCache([CACHE_TAGS.GALLERY]);
    return NextResponse.json(galleryImage);
  } catch (error) {
    console.error('Error updating gallery image:', error);
    return NextResponse.json(
      { error: 'Failed to update gallery image' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/gallery/[id]
 * Delete a gallery image
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await deleteGalleryImage(id);
    invalidateCache([CACHE_TAGS.GALLERY]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting gallery image:', error);
    return NextResponse.json(
      { error: 'Failed to delete gallery image' },
      { status: 500 }
    );
  }
}
