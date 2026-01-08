// ========================================
// Salt Lake Soaring - FAQs API
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import {
  getFAQs,
  createFAQ,
  type CreateFAQData,
} from '@/lib/services/faq';
import { invalidateCache, CACHE_TAGS } from '@/lib/cache';

/**
 * GET /api/admin/faqs
 * List all FAQs, optionally filtered by categoryId
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId') || undefined;

    const faqs = await getFAQs(categoryId);
    return NextResponse.json(faqs);
  } catch (error) {
    console.error('Error fetching FAQs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch FAQs' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/faqs
 * Create a new FAQ
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { categoryId, question, answer, sortOrder } = body;

    // Validate required fields
    if (!categoryId || typeof categoryId !== 'string' || categoryId.trim() === '') {
      return NextResponse.json(
        { error: 'Category ID is required' },
        { status: 400 }
      );
    }

    if (!question || typeof question !== 'string' || question.trim() === '') {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      );
    }

    if (!answer || typeof answer !== 'string' || answer.trim() === '') {
      return NextResponse.json(
        { error: 'Answer is required' },
        { status: 400 }
      );
    }

    const data: CreateFAQData = {
      categoryId: categoryId.trim(),
      question: question.trim(),
      answer: answer.trim(),
      sortOrder: typeof sortOrder === 'number' ? sortOrder : undefined,
    };

    const faq = await createFAQ(data);
    invalidateCache([CACHE_TAGS.FAQS]);
    return NextResponse.json(faq, { status: 201 });
  } catch (error) {
    console.error('Error creating FAQ:', error);
    return NextResponse.json(
      { error: 'Failed to create FAQ' },
      { status: 500 }
    );
  }
}
