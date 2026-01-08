// ========================================
// Salt Lake Soaring - Pilot API
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getPilot,
  updatePilot,
  deletePilot,
  type UpdatePilotData,
  type PilotHighlight,
} from '@/lib/services/pilots';
import { invalidateCache, CACHE_TAGS } from '@/lib/cache';

type RouteParams = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/admin/pilots/[id]
 * Get a single pilot by ID
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const pilot = await getPilot(id);

    if (!pilot) {
      return NextResponse.json(
        { error: 'Pilot not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(pilot);
  } catch (error) {
    console.error('Error fetching pilot:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pilot' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/pilots/[id]
 * Update a pilot
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { name, title, bio, credentials, highlights, imageId, featured, sortOrder } = body;

    const data: UpdatePilotData = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim() === '') {
        return NextResponse.json(
          { error: 'Name cannot be empty' },
          { status: 400 }
        );
      }
      data.name = name.trim();
    }

    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim() === '') {
        return NextResponse.json(
          { error: 'Title cannot be empty' },
          { status: 400 }
        );
      }
      data.title = title.trim();
    }

    if (bio !== undefined) {
      if (typeof bio !== 'string' || bio.trim() === '') {
        return NextResponse.json(
          { error: 'Bio cannot be empty' },
          { status: 400 }
        );
      }
      data.bio = bio.trim();
    }

    if (credentials !== undefined) {
      if (!Array.isArray(credentials)) {
        return NextResponse.json(
          { error: 'Credentials must be an array of strings' },
          { status: 400 }
        );
      }
      for (const cred of credentials) {
        if (typeof cred !== 'string') {
          return NextResponse.json(
            { error: 'Each credential must be a string' },
            { status: 400 }
          );
        }
      }
      data.credentials = credentials.map((c: string) => c.trim()).filter((c: string) => c !== '');
    }

    if (highlights !== undefined) {
      if (!Array.isArray(highlights)) {
        return NextResponse.json(
          { error: 'Highlights must be an array of {label, value} objects' },
          { status: 400 }
        );
      }
      for (const highlight of highlights) {
        if (
          typeof highlight !== 'object' ||
          highlight === null ||
          typeof highlight.label !== 'string' ||
          typeof highlight.value !== 'string'
        ) {
          return NextResponse.json(
            { error: 'Each highlight must have label and value strings' },
            { status: 400 }
          );
        }
      }
      data.highlights = highlights.map((h: PilotHighlight) => ({
        label: h.label.trim(),
        value: h.value.trim(),
      }));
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

    if (featured !== undefined) {
      if (typeof featured !== 'boolean') {
        return NextResponse.json(
          { error: 'Featured must be a boolean' },
          { status: 400 }
        );
      }
      data.featured = featured;
    }

    const pilot = await updatePilot(id, data);
    invalidateCache([CACHE_TAGS.PILOTS]);
    return NextResponse.json(pilot);
  } catch (error) {
    console.error('Error updating pilot:', error);
    return NextResponse.json(
      { error: 'Failed to update pilot' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/pilots/[id]
 * Delete a pilot
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await deletePilot(id);
    invalidateCache([CACHE_TAGS.PILOTS]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting pilot:', error);
    return NextResponse.json(
      { error: 'Failed to delete pilot' },
      { status: 500 }
    );
  }
}
