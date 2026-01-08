// ========================================
// Salt Lake Soaring - Fleet Item API
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getFleetItem,
  updateFleetItem,
  deleteFleetItem,
  type UpdateFleetItemData,
} from '@/lib/services/fleet';
import { invalidateCache, CACHE_TAGS } from '@/lib/cache';

type RouteParams = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/admin/fleet/[id]
 * Get a single fleet item by ID
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const fleetItem = await getFleetItem(id);

    if (!fleetItem) {
      return NextResponse.json(
        { error: 'Fleet item not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(fleetItem);
  } catch (error) {
    console.error('Error fetching fleet item:', error);
    return NextResponse.json(
      { error: 'Failed to fetch fleet item' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/fleet/[id]
 * Update a fleet item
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
      nickname,
      description,
      manufacturer,
      model,
      year,
      volume,
      registration,
      capacity,
      features,
      imageId,
      sortOrder,
    } = body;

    const data: UpdateFleetItemData = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim() === '') {
        return NextResponse.json(
          { error: 'Name cannot be empty' },
          { status: 400 }
        );
      }
      data.name = name.trim();
    }

    if (nickname !== undefined) {
      if (nickname !== null && typeof nickname !== 'string') {
        return NextResponse.json(
          { error: 'Nickname must be a string or null' },
          { status: 400 }
        );
      }
      data.nickname = nickname === null ? null : nickname.trim();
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

    if (manufacturer !== undefined) {
      if (typeof manufacturer !== 'string' || manufacturer.trim() === '') {
        return NextResponse.json(
          { error: 'Manufacturer cannot be empty' },
          { status: 400 }
        );
      }
      data.manufacturer = manufacturer.trim();
    }

    if (model !== undefined) {
      if (typeof model !== 'string' || model.trim() === '') {
        return NextResponse.json(
          { error: 'Model cannot be empty' },
          { status: 400 }
        );
      }
      data.model = model.trim();
    }

    if (year !== undefined) {
      if (typeof year !== 'number') {
        return NextResponse.json(
          { error: 'Year must be a number' },
          { status: 400 }
        );
      }
      data.year = year;
    }

    if (volume !== undefined) {
      if (typeof volume !== 'string' || volume.trim() === '') {
        return NextResponse.json(
          { error: 'Volume cannot be empty' },
          { status: 400 }
        );
      }
      data.volume = volume.trim();
    }

    if (registration !== undefined) {
      if (typeof registration !== 'string' || registration.trim() === '') {
        return NextResponse.json(
          { error: 'Registration cannot be empty' },
          { status: 400 }
        );
      }
      data.registration = registration.trim();
    }

    if (capacity !== undefined) {
      if (typeof capacity !== 'number') {
        return NextResponse.json(
          { error: 'Capacity must be a number' },
          { status: 400 }
        );
      }
      data.capacity = capacity;
    }

    if (features !== undefined) {
      if (!Array.isArray(features)) {
        return NextResponse.json(
          { error: 'Features must be an array of strings' },
          { status: 400 }
        );
      }
      for (const feature of features) {
        if (typeof feature !== 'string') {
          return NextResponse.json(
            { error: 'Each feature must be a string' },
            { status: 400 }
          );
        }
      }
      data.features = features.map((f: string) => f.trim()).filter((f: string) => f !== '');
    }

    if (imageId !== undefined) {
      if (imageId !== null && typeof imageId !== 'string') {
        return NextResponse.json(
          { error: 'Image ID must be a string or null' },
          { status: 400 }
        );
      }
      data.imageId = imageId;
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

    const fleetItem = await updateFleetItem(id, data);
    invalidateCache([CACHE_TAGS.FLEET]);
    return NextResponse.json(fleetItem);
  } catch (error) {
    console.error('Error updating fleet item:', error);
    return NextResponse.json(
      { error: 'Failed to update fleet item' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/fleet/[id]
 * Delete a fleet item
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await deleteFleetItem(id);
    invalidateCache([CACHE_TAGS.FLEET]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting fleet item:', error);
    return NextResponse.json(
      { error: 'Failed to delete fleet item' },
      { status: 500 }
    );
  }
}
