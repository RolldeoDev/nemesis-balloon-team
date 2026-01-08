// ========================================
// Salt Lake Soaring - Image Cleanup API
// ========================================

import { NextResponse } from 'next/server';
import { requireAdmin, AuthError, handleAuthError } from '@/lib/auth-helpers';
import { cleanupOrphanedImage } from '@/lib/services/images';

/**
 * POST /api/admin/images/cleanup
 * Cleanup an orphaned image (delete from storage and database)
 * Only deletes if the image has no references
 * Admin-only: This is a destructive operation
 */
export async function POST(request: Request) {
  try {
    // Require admin role (destructive operation)
    await requireAdmin();

    // Parse request body
    const body = await request.json();
    const { imageId } = body;

    if (!imageId || typeof imageId !== 'string') {
      return NextResponse.json(
        { error: 'imageId is required and must be a string' },
        { status: 400 }
      );
    }

    // Attempt cleanup
    const result = await cleanupOrphanedImage(imageId);

    return NextResponse.json({
      success: true,
      deleted: result.deleted,
      reason: result.reason,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return handleAuthError(error);
    }
    console.error('Image cleanup error:', error);
    return NextResponse.json(
      { error: 'Failed to cleanup image' },
      { status: 500 }
    );
  }
}
