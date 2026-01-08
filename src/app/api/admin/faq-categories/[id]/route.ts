// ========================================
// Salt Lake Soaring - FAQ Category API
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getFAQCategory,
  updateFAQCategory,
  deleteFAQCategory,
  type UpdateFAQCategoryData,
} from '@/lib/services/faq';
import { invalidateCache, CACHE_TAGS } from '@/lib/cache';

type RouteParams = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/admin/faq-categories/[id]
 * Get a single FAQ category by ID
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const category = await getFAQCategory(id);

    if (!category) {
      return NextResponse.json(
        { error: 'FAQ category not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(category);
  } catch (error) {
    console.error('Error fetching FAQ category:', error);
    return NextResponse.json(
      { error: 'Failed to fetch FAQ category' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/faq-categories/[id]
 * Update an FAQ category
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { name, slug, icon, description, sortOrder } = body;

    const data: UpdateFAQCategoryData = {};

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

    if (icon !== undefined) {
      data.icon = icon?.trim() || undefined;
    }

    if (description !== undefined) {
      data.description = description?.trim() || undefined;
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

    const category = await updateFAQCategory(id, data);
    invalidateCache([CACHE_TAGS.FAQ_CATEGORIES, CACHE_TAGS.FAQS]);
    return NextResponse.json(category);
  } catch (error) {
    console.error('Error updating FAQ category:', error);
    return NextResponse.json(
      { error: 'Failed to update FAQ category' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/faq-categories/[id]
 * Delete an FAQ category
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await deleteFAQCategory(id);
    invalidateCache([CACHE_TAGS.FAQ_CATEGORIES, CACHE_TAGS.FAQS]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting FAQ category:', error);
    return NextResponse.json(
      { error: 'Failed to delete FAQ category' },
      { status: 500 }
    );
  }
}
