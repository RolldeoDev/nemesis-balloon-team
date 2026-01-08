// ========================================
// Salt Lake Soaring - Services API
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getServices,
  createService,
  type CreateServiceData,
} from '@/lib/services/services';
import { invalidateCache, CACHE_TAGS } from '@/lib/cache';

/**
 * GET /api/admin/services
 * List all services
 */
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const services = await getServices();
    return NextResponse.json(services);
  } catch (error) {
    console.error('Error fetching services:', error);
    return NextResponse.json(
      { error: 'Failed to fetch services' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/services
 * Create a new service
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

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

    // Validate required fields
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      );
    }

    if (!slug || typeof slug !== 'string' || slug.trim() === '') {
      return NextResponse.json(
        { error: 'Slug is required' },
        { status: 400 }
      );
    }

    if (!tagline || typeof tagline !== 'string' || tagline.trim() === '') {
      return NextResponse.json(
        { error: 'Tagline is required' },
        { status: 400 }
      );
    }

    if (!description || typeof description !== 'string' || description.trim() === '') {
      return NextResponse.json(
        { error: 'Description is required' },
        { status: 400 }
      );
    }

    if (!duration || typeof duration !== 'string' || duration.trim() === '') {
      return NextResponse.json(
        { error: 'Duration is required' },
        { status: 400 }
      );
    }

    if (!bookingUrl || typeof bookingUrl !== 'string' || bookingUrl.trim() === '') {
      return NextResponse.json(
        { error: 'Booking URL is required' },
        { status: 400 }
      );
    }

    // Validate includes (must be string array if provided)
    if (includes !== undefined && !Array.isArray(includes)) {
      return NextResponse.json(
        { error: 'Includes must be an array of strings' },
        { status: 400 }
      );
    }

    // Validate highlights (must be string array if provided)
    if (highlights !== undefined && !Array.isArray(highlights)) {
      return NextResponse.json(
        { error: 'Highlights must be an array of strings' },
        { status: 400 }
      );
    }

    const data: CreateServiceData = {
      name: name.trim(),
      slug: slug.trim(),
      tagline: tagline.trim(),
      description: description.trim(),
      price: typeof price === 'number' ? price : 0,
      priceNote: typeof priceNote === 'string' ? priceNote.trim() : undefined,
      duration: duration.trim(),
      includes: Array.isArray(includes) ? includes : [],
      highlights: Array.isArray(highlights) ? highlights : [],
      imageId: typeof imageId === 'string' ? imageId : undefined,
      featured: typeof featured === 'boolean' ? featured : false,
      bookingUrl: bookingUrl.trim(),
      sortOrder: typeof sortOrder === 'number' ? sortOrder : undefined,
    };

    const service = await createService(data);
    invalidateCache([CACHE_TAGS.SERVICES]);
    return NextResponse.json(service, { status: 201 });
  } catch (error) {
    console.error('Error creating service:', error);
    return NextResponse.json(
      { error: 'Failed to create service' },
      { status: 500 }
    );
  }
}
