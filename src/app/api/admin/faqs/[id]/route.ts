// ========================================
// Salt Lake Soaring - FAQ API
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getFAQ,
  updateFAQ,
  deleteFAQ,
  type UpdateFAQData,
} from '@/lib/services/faq';
import { invalidateCache, CACHE_TAGS } from '@/lib/cache';

type RouteParams = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/admin/faqs/[id]
 * Get a single FAQ by ID
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const faq = await getFAQ(id);

    if (!faq) {
      return NextResponse.json(
        { error: 'FAQ not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(faq);
  } catch (error) {
    console.error('Error fetching FAQ:', error);
    return NextResponse.json(
      { error: 'Failed to fetch FAQ' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/faqs/[id]
 * Update an FAQ
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { categoryId, question, answer, sortOrder } = body;

    const data: UpdateFAQData = {};

    if (categoryId !== undefined) {
      if (typeof categoryId !== 'string' || categoryId.trim() === '') {
        return NextResponse.json(
          { error: 'Category ID cannot be empty' },
          { status: 400 }
        );
      }
      data.categoryId = categoryId.trim();
    }

    if (question !== undefined) {
      if (typeof question !== 'string' || question.trim() === '') {
        return NextResponse.json(
          { error: 'Question cannot be empty' },
          { status: 400 }
        );
      }
      data.question = question.trim();
    }

    if (answer !== undefined) {
      if (typeof answer !== 'string' || answer.trim() === '') {
        return NextResponse.json(
          { error: 'Answer cannot be empty' },
          { status: 400 }
        );
      }
      data.answer = answer.trim();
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

    const faq = await updateFAQ(id, data);
    invalidateCache([CACHE_TAGS.FAQS]);
    return NextResponse.json(faq);
  } catch (error) {
    console.error('Error updating FAQ:', error);
    return NextResponse.json(
      { error: 'Failed to update FAQ' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/faqs/[id]
 * Delete an FAQ
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await deleteFAQ(id);
    invalidateCache([CACHE_TAGS.FAQS]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting FAQ:', error);
    return NextResponse.json(
      { error: 'Failed to delete FAQ' },
      { status: 500 }
    );
  }
}
