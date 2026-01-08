// ========================================
// Salt Lake Soaring - Services Data Service
// ========================================

import { prisma, isDbAvailable } from '@/lib/db';
import type { Service } from '@/types';
import { services as defaultServices } from '@/data/services';
import { createCachedFn, CACHE_TAGS, CACHE_DURATIONS } from '@/lib/cache';
import { getImageUrl } from '@/lib/image-url';

// ========================================
// Types
// ========================================

export interface CreateServiceData {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: number;
  priceNote?: string;
  duration: string;
  includes: string[];
  highlights: string[];
  imageId?: string | null;
  featured?: boolean;
  bookingUrl: string;
  sortOrder?: number;
}

export interface UpdateServiceData {
  name?: string;
  slug?: string;
  tagline?: string;
  description?: string;
  price?: number;
  priceNote?: string | null;
  duration?: string;
  includes?: string[];
  highlights?: string[];
  imageId?: string | null;
  featured?: boolean;
  bookingUrl?: string;
  sortOrder?: number;
}

// ========================================
// Service Operations
// ========================================

/**
 * Get all services with their images, ordered by sortOrder
 */
export async function getServices() {
  return prisma.service.findMany({
    include: {
      image: true,
    },
    orderBy: {
      sortOrder: 'asc',
    },
  });
}

/**
 * Get a single service by ID with its image
 */
export async function getService(id: string) {
  return prisma.service.findUnique({
    where: { id },
    include: {
      image: true,
    },
  });
}

/**
 * Get a single service by slug with its image
 */
export async function getServiceBySlug(slug: string) {
  return prisma.service.findUnique({
    where: { slug },
    include: {
      image: true,
    },
  });
}

/**
 * Get the featured service with its image
 */
export async function getFeaturedService() {
  return prisma.service.findFirst({
    where: { featured: true },
    include: {
      image: true,
    },
  });
}

/**
 * Create a new service
 * Serializes includes and highlights arrays to JSON strings
 */
export async function createService(data: CreateServiceData) {
  return prisma.service.create({
    data: {
      name: data.name,
      slug: data.slug,
      tagline: data.tagline,
      description: data.description,
      price: data.price,
      priceNote: data.priceNote,
      duration: data.duration,
      includes: JSON.stringify(data.includes),
      highlights: JSON.stringify(data.highlights),
      imageId: data.imageId,
      featured: data.featured ?? false,
      bookingUrl: data.bookingUrl,
      sortOrder: data.sortOrder ?? 0,
    },
    include: {
      image: true,
    },
  });
}

/**
 * Update a service by ID
 * Serializes includes and highlights arrays to JSON strings if provided
 */
export async function updateService(id: string, data: UpdateServiceData) {
  const updateData: Record<string, unknown> = {};

  if (data.name !== undefined) updateData.name = data.name;
  if (data.slug !== undefined) updateData.slug = data.slug;
  if (data.tagline !== undefined) updateData.tagline = data.tagline;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.price !== undefined) updateData.price = data.price;
  if (data.priceNote !== undefined) updateData.priceNote = data.priceNote;
  if (data.duration !== undefined) updateData.duration = data.duration;
  if (data.includes !== undefined) updateData.includes = JSON.stringify(data.includes);
  if (data.highlights !== undefined) updateData.highlights = JSON.stringify(data.highlights);
  if (data.imageId !== undefined) updateData.imageId = data.imageId;
  if (data.featured !== undefined) updateData.featured = data.featured;
  if (data.bookingUrl !== undefined) updateData.bookingUrl = data.bookingUrl;
  if (data.sortOrder !== undefined) updateData.sortOrder = data.sortOrder;

  return prisma.service.update({
    where: { id },
    data: updateData,
    include: {
      image: true,
    },
  });
}

/**
 * Delete a service by ID
 */
export async function deleteService(id: string) {
  return prisma.service.delete({
    where: { id },
  });
}

// ========================================
// Public API
// ========================================

/**
 * Get services formatted for public display
 * Parses JSON fields and builds image paths
 * Falls back to default data if database unavailable
 */
export async function getPublicServices(): Promise<Service[]> {
  if (!isDbAvailable) return defaultServices;

  try {
    const services = await prisma.service.findMany({
      include: {
        image: true,
      },
      orderBy: {
        sortOrder: 'asc',
      },
    });

    if (services.length === 0) return defaultServices;

    return services.map((service) => {
      // Parse includes JSON back to string array
      let includes: string[] = [];
      try {
        includes = JSON.parse(service.includes);
      } catch {
        includes = [];
      }

      // Parse highlights JSON back to string array
      let highlights: string[] = [];
      try {
        highlights = JSON.parse(service.highlights);
      } catch {
        highlights = [];
      }

      // Build image path from image or use fallback
      const image = service.image
        ? getImageUrl(service.image.filename) ?? '/images/placeholder.jpg'
        : '/images/placeholder.jpg';

      return {
        id: service.id,
        name: service.name,
        slug: service.slug,
        tagline: service.tagline,
        description: service.description,
        price: service.price,
        priceNote: service.priceNote ?? undefined,
        duration: service.duration,
        includes,
        highlights,
        image,
        featured: service.featured,
        bookingUrl: service.bookingUrl,
      };
    });
  } catch (error) {
    console.warn('Failed to fetch services, using defaults:', error);
    return defaultServices;
  }
}

// ========================================
// Cached Public API
// ========================================

export const getCachedServices = createCachedFn(
  getPublicServices,
  ['public-services'],
  [CACHE_TAGS.SERVICES],
  CACHE_DURATIONS.CONTENT
);
