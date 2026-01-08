// ========================================
// Salt Lake Soaring - Image Service
// ========================================

import { prisma } from '@/lib/db';
import { deleteFromStorage } from '@/lib/supabase-storage';

// ========================================
// Types
// ========================================

export type ImageWithRefs = {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  width: number | null;
  height: number | null;
  size: number;
  uploadedBy: string;
  createdAt: Date;
  _count: {
    galleryImages: number;
    pilots: number;
    services: number;
    fleet: number;
  };
};

// ========================================
// Image Operations
// ========================================

/**
 * Get an image by ID with reference counts
 */
export async function getImageWithRefs(id: string): Promise<ImageWithRefs | null> {
  return prisma.image.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          galleryImages: true,
          pilots: true,
          services: true,
          fleet: true,
        },
      },
    },
  });
}

/**
 * Check if an image is orphaned (not referenced by any content)
 */
export async function isImageOrphaned(imageId: string): Promise<boolean> {
  const image = await getImageWithRefs(imageId);

  if (!image) {
    return true; // Non-existent image is considered orphaned
  }

  const totalRefs =
    image._count.galleryImages +
    image._count.pilots +
    image._count.services +
    image._count.fleet;

  return totalRefs === 0;
}

/**
 * Delete an image from both database and storage
 * WARNING: This does not check for references - use cleanupOrphanedImage for safe deletion
 */
export async function deleteImage(imageId: string): Promise<void> {
  // Get the image to find the storage path
  const image = await prisma.image.findUnique({
    where: { id: imageId },
    select: { filename: true },
  });

  if (!image) {
    throw new Error(`Image not found: ${imageId}`);
  }

  // Delete from storage first (if it fails, we don't want to delete DB record)
  try {
    await deleteFromStorage(image.filename);
  } catch (error) {
    // Log but continue - file might already be deleted
    console.warn(`Failed to delete from storage: ${image.filename}`, error);
  }

  // Delete from database
  await prisma.image.delete({
    where: { id: imageId },
  });
}

/**
 * Safely cleanup an orphaned image
 * Returns true if image was deleted, false if it's still referenced
 */
export async function cleanupOrphanedImage(imageId: string): Promise<{ deleted: boolean; reason?: string }> {
  // Check if image exists
  const image = await getImageWithRefs(imageId);

  if (!image) {
    return { deleted: false, reason: 'Image not found' };
  }

  // Check if orphaned
  const orphaned = await isImageOrphaned(imageId);

  if (!orphaned) {
    return { deleted: false, reason: 'Image is still referenced' };
  }

  // Safe to delete
  await deleteImage(imageId);

  return { deleted: true };
}
