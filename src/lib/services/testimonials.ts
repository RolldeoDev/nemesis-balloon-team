// ========================================
// Salt Lake Soaring - Testimonials Data Service
// ========================================

import { prisma, isDbAvailable } from '@/lib/db';
import type { Testimonial } from '@/types';
import { testimonials as defaultTestimonials } from '@/data/testimonials';
import { createCachedFn, CACHE_TAGS, CACHE_DURATIONS } from '@/lib/cache';

// ========================================
// Types
// ========================================

export type CreateTestimonialData = {
  name: string;
  location: string;
  rating: number;
  text: string;
  date: Date;
  flightType?: string;
  sortOrder?: number;
};

export type UpdateTestimonialData = Partial<CreateTestimonialData>;

// ========================================
// Testimonial Operations
// ========================================

/**
 * Get all testimonials ordered by sortOrder
 */
export async function getTestimonials() {
  return prisma.testimonial.findMany({
    orderBy: { sortOrder: 'asc' },
  });
}

/**
 * Get a single testimonial by ID
 */
export async function getTestimonial(id: string) {
  return prisma.testimonial.findUnique({
    where: { id },
  });
}

/**
 * Create a new testimonial
 */
export async function createTestimonial(data: CreateTestimonialData) {
  return prisma.testimonial.create({
    data: {
      name: data.name,
      location: data.location,
      rating: data.rating,
      text: data.text,
      date: data.date,
      flightType: data.flightType,
      sortOrder: data.sortOrder ?? 0,
    },
  });
}

/**
 * Update an existing testimonial
 */
export async function updateTestimonial(id: string, data: UpdateTestimonialData) {
  return prisma.testimonial.update({
    where: { id },
    data,
  });
}

/**
 * Delete a testimonial
 */
export async function deleteTestimonial(id: string) {
  return prisma.testimonial.delete({
    where: { id },
  });
}

// ========================================
// Public API
// ========================================

/**
 * Get testimonials formatted for public display
 * Returns testimonials with date as ISO string to match the Testimonial type
 * Falls back to default data if database unavailable
 */
export async function getPublicTestimonials(): Promise<Testimonial[]> {
  if (!isDbAvailable) return defaultTestimonials;

  try {
    const testimonials = await prisma.testimonial.findMany({
      orderBy: { sortOrder: 'asc' },
    });

    if (testimonials.length === 0) return defaultTestimonials;

    return testimonials.map((testimonial) => ({
      id: testimonial.id,
      name: testimonial.name,
      location: testimonial.location,
      rating: testimonial.rating,
      text: testimonial.text,
      date: testimonial.date.toISOString(),
      flightType: testimonial.flightType ?? undefined,
    }));
  } catch (error) {
    console.warn('Failed to fetch testimonials, using defaults:', error);
    return defaultTestimonials;
  }
}

// ========================================
// Cached Public API
// ========================================

export const getCachedTestimonials = createCachedFn(
  getPublicTestimonials,
  ['public-testimonials'],
  [CACHE_TAGS.TESTIMONIALS],
  CACHE_DURATIONS.CONTENT
);
