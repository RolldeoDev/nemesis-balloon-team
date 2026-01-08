// ========================================
// Salt Lake Soaring - Gallery Image Visibility Toggle API
// ========================================

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { invalidateCache, CACHE_TAGS } from '@/lib/cache';

type RouteParams = {
  params: Promise<{ id: string }>;
};

/**
 * PATCH /api/admin/gallery/[id]/visibility
 * Toggle the visibility of a gallery image
 */
export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Get current gallery image
    const galleryImage = await prisma.galleryImage.findUnique({
      where: { id },
      include: { image: true },
    });

    if (!galleryImage) {
      return NextResponse.json(
        { error: 'Gallery image not found' },
        { status: 404 }
      );
    }

    // Toggle visibility
    const updated = await prisma.galleryImage.update({
      where: { id },
      data: { visible: !galleryImage.visible },
      include: { image: true },
    });

    // Invalidate cache
    await invalidateCache([CACHE_TAGS.GALLERY]);

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Visibility toggle error:', error);
    return NextResponse.json(
      { error: 'Failed to toggle visibility' },
      { status: 500 }
    );
  }
}
