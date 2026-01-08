// ========================================
// Salt Lake Soaring - Service API
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getService,
  updateService,
  deleteService,
  type UpdateServiceData,
} from '@/lib/services/services';
import { invalidateCache, CACHE_TAGS } from '@/lib/cache';

type RouteParams = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/admin/services/[id]
 * Get a single service by ID
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const service = await getService(id);

    if (!service) {
      return NextResponse.json(
        { error: 'Service not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(service);
  } catch (error) {
    console.error('Error fetching service:', error);
    return NextResponse.json(
      { error: 'Failed to fetch service' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/services/[id]
 * Update a service
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const {
      name,
      slug,
      tagline,
      description,
      price,
      priceNote,
      duration,
      includes,
      highlights,
      imageId,
      featured,
      bookingUrl,
      sortOrder,
    } = body;

    const data: UpdateServiceData = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim() === '') {
        return NextResponse.json(
          { error: 'Name cannot be empty' },
          { status: 400 }
        );
      }
      data.name = name.trim();
    }

    if (slug !== undefined) {
      if (typeof slug !== 'string' || slug.trim() === '') {
        return NextResponse.json(
          { error: 'Slug cannot be empty' },
          { status: 400 }
        );
      }
      data.slug = slug.trim();
    }

    if (tagline !== undefined) {
      if (typeof tagline !== 'string' || tagline.trim() === '') {
        return NextResponse.json(
          { error: 'Tagline cannot be empty' },
          { status: 400 }
        );
      }
      data.tagline = tagline.trim();
    }

    if (description !== undefined) {
      if (typeof description !== 'string' || description.trim() === '') {
        return NextResponse.json(
          { error: 'Description cannot be empty' },
          { status: 400 }
        );
      }
      data.description = description.trim();
    }

    if (price !== undefined) {
      if (typeof price !== 'number') {
        return NextResponse.json(
          { error: 'Price must be a number' },
          { status: 400 }
        );
      }
      data.price = price;
    }

    if (priceNote !== undefined) {
      data.priceNote = priceNote === null ? null : String(priceNote).trim();
    }

    if (duration !== undefined) {
      if (typeof duration !== 'string' || duration.trim() === '') {
        return NextResponse.json(
          { error: 'Duration cannot be empty' },
          { status: 400 }
        );
      }
      data.duration = duration.trim();
    }

    if (includes !== undefined) {
      if (!Array.isArray(includes)) {
        return NextResponse.json(
          { error: 'Includes must be an array of strings' },
          { status: 400 }
        );
      }
      data.includes = includes;
    }

    if (highlights !== undefined) {
      if (!Array.isArray(highlights)) {
        return NextResponse.json(
          { error: 'Highlights must be an array of strings' },
          { status: 400 }
        );
      }
      data.highlights = highlights;
    }

    if (imageId !== undefined) {
      data.imageId = imageId === null ? null : String(imageId);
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

    if (bookingUrl !== undefined) {
      if (typeof bookingUrl !== 'string' || bookingUrl.trim() === '') {
        return NextResponse.json(
          { error: 'Booking URL cannot be empty' },
          { status: 400 }
        );
      }
      data.bookingUrl = bookingUrl.trim();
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

    const service = await updateService(id, data);
    invalidateCache([CACHE_TAGS.SERVICES]);
    return NextResponse.json(service);
  } catch (error) {
    console.error('Error updating service:', error);
    return NextResponse.json(
      { error: 'Failed to update service' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/services/[id]
 * Delete a service
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await deleteService(id);
    invalidateCache([CACHE_TAGS.SERVICES]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting service:', error);
    return NextResponse.json(
      { error: 'Failed to delete service' },
      { status: 500 }
    );
  }
}
