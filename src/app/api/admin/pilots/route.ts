// ========================================
// Salt Lake Soaring - Pilots API
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getPilots,
  createPilot,
  type CreatePilotData,
  type PilotHighlight,
} from '@/lib/services/pilots';
import { invalidateCache, CACHE_TAGS } from '@/lib/cache';

/**
 * GET /api/admin/pilots
 * List all pilots
 */
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const pilots = await getPilots();
    return NextResponse.json(pilots);
  } catch (error) {
    console.error('Error fetching pilots:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pilots' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/pilots
 * Create a new pilot
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, title, bio, credentials, highlights, imageId, featured, sortOrder } = body;

    // Validate required fields
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      );
    }

    if (!title || typeof title !== 'string' || title.trim() === '') {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    if (!bio || typeof bio !== 'string' || bio.trim() === '') {
      return NextResponse.json(
        { error: 'Bio is required' },
        { status: 400 }
      );
    }

    // Validate credentials (optional, but must be string array if provided)
    let validatedCredentials: string[] = [];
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
      validatedCredentials = credentials.map((c: string) => c.trim()).filter((c: string) => c !== '');
    }

    // Validate highlights (optional, but must be {label,value}[] if provided)
    let validatedHighlights: PilotHighlight[] = [];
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
      validatedHighlights = highlights.map((h: PilotHighlight) => ({
        label: h.label.trim(),
        value: h.value.trim(),
      }));
    }

    const data: CreatePilotData = {
      name: name.trim(),
      title: title.trim(),
      bio: bio.trim(),
      credentials: validatedCredentials,
      highlights: validatedHighlights,
      imageId: typeof imageId === 'string' ? imageId : undefined,
      featured: typeof featured === 'boolean' ? featured : undefined,
      sortOrder: typeof sortOrder === 'number' ? sortOrder : undefined,
    };

    const pilot = await createPilot(data);
    invalidateCache([CACHE_TAGS.PILOTS]);
    return NextResponse.json(pilot, { status: 201 });
  } catch (error) {
    console.error('Error creating pilot:', error);
    return NextResponse.json(
      { error: 'Failed to create pilot' },
      { status: 500 }
    );
  }
}
