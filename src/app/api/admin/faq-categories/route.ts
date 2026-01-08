// ========================================
// Salt Lake Soaring - FAQ Categories API
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getFAQCategories,
  createFAQCategory,
  type CreateFAQCategoryData,
} from '@/lib/services/faq';
import { invalidateCache, CACHE_TAGS } from '@/lib/cache';

/**
 * GET /api/admin/faq-categories
 * List all FAQ categories
 */
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const categories = await getFAQCategories();
    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error fetching FAQ categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch FAQ categories' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/faq-categories
 * Create a new FAQ category
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, slug, icon, description, sortOrder } = body;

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

    const data: CreateFAQCategoryData = {
      name: name.trim(),
      slug: slug.trim(),
      icon: icon?.trim() || undefined,
      description: description?.trim() || undefined,
      sortOrder: typeof sortOrder === 'number' ? sortOrder : undefined,
    };

    const category = await createFAQCategory(data);
    invalidateCache([CACHE_TAGS.FAQ_CATEGORIES, CACHE_TAGS.FAQS]);
    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error('Error creating FAQ category:', error);
    return NextResponse.json(
      { error: 'Failed to create FAQ category' },
      { status: 500 }
    );
  }
}
