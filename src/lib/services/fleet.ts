// ========================================
// Salt Lake Soaring - Fleet Data Service
// ========================================

import { prisma, isDbAvailable } from '@/lib/db';
import type { Balloon } from '@/types';
import { fleet as defaultFleet } from '@/data/fleet';
import { createCachedFn, CACHE_TAGS, CACHE_DURATIONS } from '@/lib/cache';
import { getImageUrl } from '@/lib/image-url';

// ========================================
// Types
// ========================================

export interface CreateFleetItemData {
  name: string;
  nickname?: string | null;
  description: string;
  manufacturer: string;
  model: string;
  year: number;
  volume: string;
  registration: string;
  capacity: number;
  features: string[];
  imageId?: string | null;
  sortOrder?: number;
}

export interface UpdateFleetItemData {
  name?: string;
  nickname?: string | null;
  description?: string;
  manufacturer?: string;
  model?: string;
  year?: number;
  volume?: string;
  registration?: string;
  capacity?: number;
  features?: string[];
  imageId?: string | null;
  sortOrder?: number;
}

// ========================================
// Fleet Operations
// ========================================

/**
 * Get all fleet items with their images, ordered by sortOrder
 */
export async function getFleet() {
  return prisma.fleet.findMany({
    include: {
      image: true,
    },
    orderBy: {
      sortOrder: 'asc',
    },
  });
}

/**
 * Get a single fleet item by ID with its image
 */
export async function getFleetItem(id: string) {
  return prisma.fleet.findUnique({
    where: { id },
    include: {
      image: true,
    },
  });
}

/**
 * Create a new fleet item
 * Serializes features array to JSON string
 */
export async function createFleetItem(data: CreateFleetItemData) {
  return prisma.fleet.create({
    data: {
      name: data.name,
      nickname: data.nickname,
      description: data.description,
      manufacturer: data.manufacturer,
      model: data.model,
      year: data.year,
      volume: data.volume,
      registration: data.registration,
      capacity: data.capacity,
      features: JSON.stringify(data.features),
      imageId: data.imageId,
      sortOrder: data.sortOrder ?? 0,
    },
    include: {
      image: true,
    },
  });
}

/**
 * Update a fleet item by ID
 * Serializes features array to JSON string if provided
 */
export async function updateFleetItem(id: string, data: UpdateFleetItemData) {
  const updateData: Record<string, unknown> = {};

  if (data.name !== undefined) updateData.name = data.name;
  if (data.nickname !== undefined) updateData.nickname = data.nickname;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.manufacturer !== undefined) updateData.manufacturer = data.manufacturer;
  if (data.model !== undefined) updateData.model = data.model;
  if (data.year !== undefined) updateData.year = data.year;
  if (data.volume !== undefined) updateData.volume = data.volume;
  if (data.registration !== undefined) updateData.registration = data.registration;
  if (data.capacity !== undefined) updateData.capacity = data.capacity;
  if (data.features !== undefined) updateData.features = JSON.stringify(data.features);
  if (data.imageId !== undefined) updateData.imageId = data.imageId;
  if (data.sortOrder !== undefined) updateData.sortOrder = data.sortOrder;

  return prisma.fleet.update({
    where: { id },
    data: updateData,
    include: {
      image: true,
    },
  });
}

/**
 * Delete a fleet item by ID
 */
export async function deleteFleetItem(id: string) {
  return prisma.fleet.delete({
    where: { id },
  });
}

// ========================================
// Public API
// ========================================

/**
 * Get fleet items formatted for public display
 * Parses JSON fields, builds photo paths, and constructs specs object
 * Falls back to default data if database unavailable
 */
export async function getPublicFleet(): Promise<Balloon[]> {
  if (!isDbAvailable) return defaultFleet;

  try {
    const fleetItems = await prisma.fleet.findMany({
      include: {
        image: true,
      },
      orderBy: {
        sortOrder: 'asc',
      },
    });

    // Return defaults if no fleet items in database
    if (fleetItems.length === 0) return defaultFleet;

    return fleetItems.map((item) => {
      // Parse features JSON back to string array
      let features: string[] = [];
      try {
        features = JSON.parse(item.features);
      } catch {
        features = [];
      }

      // Build photo path from image or use fallback
      const photo = item.image
        ? getImageUrl(item.image.filename) ?? '/images/placeholder.jpg'
        : '/images/placeholder.jpg';

      // Build specs object
      const specs = {
        manufacturer: item.manufacturer,
        model: item.model,
        year: item.year,
        volume: item.volume,
        registration: item.registration,
        capacity: item.capacity,
      };

      return {
        id: item.id,
        name: item.name,
        nickname: item.nickname ?? undefined,
        description: item.description,
        photo,
        specs,
        features,
      };
    });
  } catch (error) {
    console.warn('Failed to fetch fleet, using defaults:', error);
    return defaultFleet;
  }
}

// ========================================
// Cached Public API
// ========================================

export const getCachedFleet = createCachedFn(
  getPublicFleet,
  ['public-fleet'],
  [CACHE_TAGS.FLEET],
  CACHE_DURATIONS.CONTENT
);
