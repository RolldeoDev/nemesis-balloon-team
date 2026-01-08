// ========================================
// Salt Lake Soaring - Testimonial API
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getTestimonial,
  updateTestimonial,
  deleteTestimonial,
  type UpdateTestimonialData,
} from '@/lib/services/testimonials';
import { invalidateCache, CACHE_TAGS } from '@/lib/cache';

type RouteParams = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/admin/testimonials/[id]
 * Get a single testimonial by ID
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const testimonial = await getTestimonial(id);

    if (!testimonial) {
      return NextResponse.json(
        { error: 'Testimonial not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(testimonial);
  } catch (error) {
    console.error('Error fetching testimonial:', error);
    return NextResponse.json(
      { error: 'Failed to fetch testimonial' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/testimonials/[id]
 * Update a testimonial
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { name, location, rating, text, date, flightType, sortOrder } = body;

    const data: UpdateTestimonialData = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim() === '') {
        return NextResponse.json(
          { error: 'Name cannot be empty' },
          { status: 400 }
        );
      }
      data.name = name.trim();
    }

    if (location !== undefined) {
      if (typeof location !== 'string' || location.trim() === '') {
        return NextResponse.json(
          { error: 'Location cannot be empty' },
          { status: 400 }
        );
      }
      data.location = location.trim();
    }

    if (rating !== undefined) {
      if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
        return NextResponse.json(
          { error: 'Rating must be an integer between 1 and 5' },
          { status: 400 }
        );
      }
      data.rating = rating;
    }

    if (text !== undefined) {
      if (typeof text !== 'string' || text.trim() === '') {
        return NextResponse.json(
          { error: 'Text cannot be empty' },
          { status: 400 }
        );
      }
      data.text = text.trim();
    }

    if (date !== undefined) {
      if (typeof date !== 'string') {
        return NextResponse.json(
          { error: 'Date must be a string' },
          { status: 400 }
        );
      }
      const parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) {
        return NextResponse.json(
          { error: 'Invalid date format' },
          { status: 400 }
        );
      }
      data.date = parsedDate;
    }

    if (flightType !== undefined) {
      if (flightType !== null && (typeof flightType !== 'string' || flightType.trim() === '')) {
        return NextResponse.json(
          { error: 'Flight type must be a non-empty string or null' },
          { status: 400 }
        );
      }
      data.flightType = flightType === null ? undefined : flightType.trim();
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

    const testimonial = await updateTestimonial(id, data);
    invalidateCache([CACHE_TAGS.TESTIMONIALS]);
    return NextResponse.json(testimonial);
  } catch (error) {
    console.error('Error updating testimonial:', error);
    return NextResponse.json(
      { error: 'Failed to update testimonial' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/testimonials/[id]
 * Delete a testimonial
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await deleteTestimonial(id);
    invalidateCache([CACHE_TAGS.TESTIMONIALS]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting testimonial:', error);
    return NextResponse.json(
      { error: 'Failed to delete testimonial' },
      { status: 500 }
    );
  }
}
