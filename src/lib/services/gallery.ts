// ========================================
// Salt Lake Soaring - Gallery Data Service
// ========================================

import { prisma, isDbAvailable } from '@/lib/db';
import type { GalleryImage } from '@/types';
import { galleryImages as defaultGalleryImages } from '@/data/gallery';
import { createCachedFn, CACHE_TAGS, CACHE_DURATIONS } from '@/lib/cache';
import { getImageUrl } from '@/lib/image-url';

// ========================================
// Types
// ========================================

export type GalleryCategory = 'flight' | 'balloon' | 'landscape' | 'team' | 'celebration';

export type CreateGalleryImageData = {
  imageId: string;
  title?: string;
  alt: string;
  category: string;
  featured?: boolean;
  visible?: boolean;
  sortOrder?: number;
};

export type UpdateGalleryImageData = Partial<CreateGalleryImageData>;

// ========================================
// Gallery Image Operations
// ========================================

/**
 * Get all gallery images with their Image relation, optionally filtered by category
 * Ordered by sortOrder
 */
export async function getGalleryImages(category?: string) {
  return prisma.galleryImage.findMany({
    where: category ? { category } : undefined,
    include: {
      image: true,
    },
    orderBy: { sortOrder: 'asc' },
  });
}

/**
 * Get a single gallery image by ID with its Image relation
 */
export async function getGalleryImage(id: string) {
  return prisma.galleryImage.findUnique({
    where: { id },
    include: {
      image: true,
    },
  });
}

/**
 * Get only featured gallery images with their Image relation
 * Ordered by sortOrder
 */
export async function getFeaturedGalleryImages() {
  return prisma.galleryImage.findMany({
    where: { featured: true },
    include: {
      image: true,
    },
    orderBy: { sortOrder: 'asc' },
  });
}

/**
 * Create a new gallery image record
 */
export async function createGalleryImage(data: CreateGalleryImageData) {
  return prisma.galleryImage.create({
    data: {
      imageId: data.imageId,
      title: data.title,
      alt: data.alt,
      category: data.category,
      featured: data.featured ?? false,
      sortOrder: data.sortOrder ?? 0,
    },
    include: {
      image: true,
    },
  });
}

/**
 * Update an existing gallery image record
 */
export async function updateGalleryImage(id: string, data: UpdateGalleryImageData) {
  return prisma.galleryImage.update({
    where: { id },
    data,
    include: {
      image: true,
    },
  });
}

/**
 * Delete a gallery image record (does not delete the underlying Image record)
 */
export async function deleteGalleryImage(id: string) {
  return prisma.galleryImage.delete({
    where: { id },
  });
}

// ========================================
// Public API
// ========================================

/**
 * Get gallery images formatted for public display
 * Returns images with src paths suitable for frontend consumption
 */
export async function getPublicGalleryImages(): Promise<GalleryImage[]> {
  if (!isDbAvailable) return defaultGalleryImages;

  try {
    const galleryImages = await prisma.galleryImage.findMany({
      where: { visible: true },
      include: {
        image: true,
      },
      orderBy: { sortOrder: 'asc' },
    });

    if (galleryImages.length === 0) return defaultGalleryImages;

    return galleryImages.map((galleryImage) => ({
      id: galleryImage.id,
      src: getImageUrl(galleryImage.image.filename) ?? '/images/placeholder.jpg',
      alt: galleryImage.alt,
      category: galleryImage.category as GalleryCategory,
      featured: galleryImage.featured,
      width: galleryImage.image.width ?? 800,
      height: galleryImage.image.height ?? 600,
    }));
  } catch (error) {
    console.warn('Failed to fetch gallery images, using defaults:', error);
    return defaultGalleryImages;
  }
}

// ========================================
// Cached Public API
// ========================================

export const getCachedGalleryImages = createCachedFn(
  getPublicGalleryImages,
  ['public-gallery'],
  [CACHE_TAGS.GALLERY],
  CACHE_DURATIONS.MEDIA
);
