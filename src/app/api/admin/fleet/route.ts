// ========================================
// Salt Lake Soaring - Fleet API
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getFleet,
  createFleetItem,
  type CreateFleetItemData,
} from '@/lib/services/fleet';
import { invalidateCache, CACHE_TAGS } from '@/lib/cache';

/**
 * GET /api/admin/fleet
 * List all fleet items
 */
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const fleet = await getFleet();
    return NextResponse.json(fleet);
  } catch (error) {
    console.error('Error fetching fleet:', error);
    return NextResponse.json(
      { error: 'Failed to fetch fleet' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/fleet
 * Create a new fleet item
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

    // Validate required fields
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      );
    }

    if (!description || typeof description !== 'string' || description.trim() === '') {
      return NextResponse.json(
        { error: 'Description is required' },
        { status: 400 }
      );
    }

    if (!manufacturer || typeof manufacturer !== 'string' || manufacturer.trim() === '') {
      return NextResponse.json(
        { error: 'Manufacturer is required' },
        { status: 400 }
      );
    }

    if (!model || typeof model !== 'string' || model.trim() === '') {
      return NextResponse.json(
        { error: 'Model is required' },
        { status: 400 }
      );
    }

    if (year === undefined || typeof year !== 'number') {
      return NextResponse.json(
        { error: 'Year is required and must be a number' },
        { status: 400 }
      );
    }

    if (!volume || typeof volume !== 'string' || volume.trim() === '') {
      return NextResponse.json(
        { error: 'Volume is required' },
        { status: 400 }
      );
    }

    if (!registration || typeof registration !== 'string' || registration.trim() === '') {
      return NextResponse.json(
        { error: 'Registration is required' },
        { status: 400 }
      );
    }

    if (capacity === undefined || typeof capacity !== 'number') {
      return NextResponse.json(
        { error: 'Capacity is required and must be a number' },
        { status: 400 }
      );
    }

    // Validate features (optional, but must be string array if provided)
    let validatedFeatures: string[] = [];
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
      validatedFeatures = features.map((f: string) => f.trim()).filter((f: string) => f !== '');
    }

    const data: CreateFleetItemData = {
      name: name.trim(),
      nickname: typeof nickname === 'string' ? nickname.trim() : null,
      description: description.trim(),
      manufacturer: manufacturer.trim(),
      model: model.trim(),
      year,
      volume: volume.trim(),
      registration: registration.trim(),
      capacity,
      features: validatedFeatures,
      imageId: typeof imageId === 'string' ? imageId : undefined,
      sortOrder: typeof sortOrder === 'number' ? sortOrder : undefined,
    };

    const fleetItem = await createFleetItem(data);
    invalidateCache([CACHE_TAGS.FLEET]);
    return NextResponse.json(fleetItem, { status: 201 });
  } catch (error) {
    console.error('Error creating fleet item:', error);
    return NextResponse.json(
      { error: 'Failed to create fleet item' },
      { status: 500 }
    );
  }
}
