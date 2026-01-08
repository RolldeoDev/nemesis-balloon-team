// ========================================
// Salt Lake Soaring - Pilots Data Service
// ========================================

import { prisma, isDbAvailable } from '@/lib/db';
import type { TeamMember } from '@/types';
import { teamMembers as defaultTeamMembers } from '@/data/team';
import { createCachedFn, CACHE_TAGS, CACHE_DURATIONS } from '@/lib/cache';
import { getImageUrl } from '@/lib/image-url';

// ========================================
// Types
// ========================================

export interface PilotHighlight {
  label: string;
  value: string;
}

export interface CreatePilotData {
  name: string;
  title: string;
  bio: string;
  credentials: string[];
  highlights: PilotHighlight[];
  imageId?: string | null;
  featured?: boolean;
  sortOrder?: number;
}

export interface UpdatePilotData {
  name?: string;
  title?: string;
  bio?: string;
  credentials?: string[];
  highlights?: PilotHighlight[];
  imageId?: string | null;
  featured?: boolean;
  sortOrder?: number;
}

// ========================================
// Pilot Operations
// ========================================

/**
 * Get all pilots with their images, ordered by sortOrder
 */
export async function getPilots() {
  return prisma.pilot.findMany({
    include: {
      image: true,
    },
    orderBy: {
      sortOrder: 'asc',
    },
  });
}

/**
 * Get a single pilot by ID with their image
 */
export async function getPilot(id: string) {
  return prisma.pilot.findUnique({
    where: { id },
    include: {
      image: true,
    },
  });
}

/**
 * Create a new pilot
 * Serializes credentials and highlights arrays to JSON strings
 */
export async function createPilot(data: CreatePilotData) {
  return prisma.pilot.create({
    data: {
      name: data.name,
      title: data.title,
      bio: data.bio,
      credentials: JSON.stringify(data.credentials),
      highlights: JSON.stringify(data.highlights),
      imageId: data.imageId,
      featured: data.featured ?? false,
      sortOrder: data.sortOrder ?? 0,
    },
    include: {
      image: true,
    },
  });
}

/**
 * Update a pilot by ID
 * Serializes credentials and highlights arrays to JSON strings if provided
 */
export async function updatePilot(id: string, data: UpdatePilotData) {
  const updateData: Record<string, unknown> = {};

  if (data.name !== undefined) updateData.name = data.name;
  if (data.title !== undefined) updateData.title = data.title;
  if (data.bio !== undefined) updateData.bio = data.bio;
  if (data.credentials !== undefined) updateData.credentials = JSON.stringify(data.credentials);
  if (data.highlights !== undefined) updateData.highlights = JSON.stringify(data.highlights);
  if (data.imageId !== undefined) updateData.imageId = data.imageId;
  if (data.featured !== undefined) updateData.featured = data.featured;
  if (data.sortOrder !== undefined) updateData.sortOrder = data.sortOrder;

  return prisma.pilot.update({
    where: { id },
    data: updateData,
    include: {
      image: true,
    },
  });
}

/**
 * Delete a pilot by ID
 */
export async function deletePilot(id: string) {
  return prisma.pilot.delete({
    where: { id },
  });
}

// ========================================
// Public API
// ========================================

/**
 * Get pilots formatted for public display
 * Parses JSON fields and builds photo paths
 * Falls back to default data if database unavailable
 */
export async function getPublicPilots(): Promise<TeamMember[]> {
  if (!isDbAvailable) return defaultTeamMembers;

  try {
    const pilots = await prisma.pilot.findMany({
      include: {
        image: true,
      },
      orderBy: {
        sortOrder: 'asc',
      },
    });

    // Return defaults if no pilots in database
    if (pilots.length === 0) return defaultTeamMembers;

    return pilots.map((pilot) => {
      // Parse credentials JSON back to string array
      let credentials: string[] = [];
      try {
        credentials = JSON.parse(pilot.credentials);
      } catch {
        credentials = [];
      }

      // Parse highlights JSON back to object array
      let highlights: PilotHighlight[] = [];
      try {
        highlights = JSON.parse(pilot.highlights);
      } catch {
        highlights = [];
      }

      // Build photo path from image or use fallback
      const photo = pilot.image
        ? getImageUrl(pilot.image.filename) ?? '/images/placeholder.jpg'
        : '/images/placeholder.jpg';

      return {
        id: pilot.id,
        name: pilot.name,
        title: pilot.title,
        photo,
        bio: pilot.bio,
        credentials,
        highlights,
        featured: pilot.featured,
      };
    });
  } catch (error) {
    console.warn('Failed to fetch pilots, using defaults:', error);
    return defaultTeamMembers;
  }
}

// ========================================
// Cached Public API
// ========================================

export const getCachedPilots = createCachedFn(
  getPublicPilots,
  ['public-pilots'],
  [CACHE_TAGS.PILOTS],
  CACHE_DURATIONS.CONTENT
);
