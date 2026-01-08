// ========================================
// Salt Lake Soaring - FAQ Data Service
// ========================================

import { prisma, isDbAvailable } from '@/lib/db';
import { faqCategories as defaultFAQCategories } from '@/data/faq';
import { createCachedFn, CACHE_TAGS, CACHE_DURATIONS } from '@/lib/cache';

// ========================================
// Types
// ========================================

export type CreateFAQCategoryData = {
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  sortOrder?: number;
};

export type UpdateFAQCategoryData = Partial<CreateFAQCategoryData>;

export type CreateFAQData = {
  categoryId: string;
  question: string;
  answer: string;
  sortOrder?: number;
};

export type UpdateFAQData = Partial<CreateFAQData>;

export type PublicFAQCategory = {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  questions: {
    id: string;
    question: string;
    answer: string;
  }[];
};

// ========================================
// FAQ Category Operations
// ========================================

/**
 * Get all FAQ categories with their questions, ordered by sortOrder
 */
export async function getFAQCategories() {
  return prisma.fAQCategory.findMany({
    include: {
      questions: {
        orderBy: { sortOrder: 'asc' },
      },
    },
    orderBy: { sortOrder: 'asc' },
  });
}

/**
 * Get a single FAQ category by ID with its questions
 */
export async function getFAQCategory(id: string) {
  return prisma.fAQCategory.findUnique({
    where: { id },
    include: {
      questions: {
        orderBy: { sortOrder: 'asc' },
      },
    },
  });
}

/**
 * Create a new FAQ category
 */
export async function createFAQCategory(data: CreateFAQCategoryData) {
  return prisma.fAQCategory.create({
    data: {
      name: data.name,
      slug: data.slug,
      icon: data.icon,
      description: data.description,
      sortOrder: data.sortOrder ?? 0,
    },
    include: {
      questions: true,
    },
  });
}

/**
 * Update an existing FAQ category
 */
export async function updateFAQCategory(id: string, data: UpdateFAQCategoryData) {
  return prisma.fAQCategory.update({
    where: { id },
    data,
    include: {
      questions: {
        orderBy: { sortOrder: 'asc' },
      },
    },
  });
}

/**
 * Delete an FAQ category and all its questions
 */
export async function deleteFAQCategory(id: string) {
  return prisma.fAQCategory.delete({
    where: { id },
  });
}

// ========================================
// FAQ Question Operations
// ========================================

/**
 * Get all FAQs, optionally filtered by category
 */
export async function getFAQs(categoryId?: string) {
  return prisma.fAQ.findMany({
    where: categoryId ? { categoryId } : undefined,
    include: {
      category: true,
    },
    orderBy: { sortOrder: 'asc' },
  });
}

/**
 * Get a single FAQ by ID
 */
export async function getFAQ(id: string) {
  return prisma.fAQ.findUnique({
    where: { id },
    include: {
      category: true,
    },
  });
}

/**
 * Create a new FAQ
 */
export async function createFAQ(data: CreateFAQData) {
  return prisma.fAQ.create({
    data: {
      categoryId: data.categoryId,
      question: data.question,
      answer: data.answer,
      sortOrder: data.sortOrder ?? 0,
    },
    include: {
      category: true,
    },
  });
}

/**
 * Update an existing FAQ
 */
export async function updateFAQ(id: string, data: UpdateFAQData) {
  return prisma.fAQ.update({
    where: { id },
    data,
    include: {
      category: true,
    },
  });
}

/**
 * Delete an FAQ
 */
export async function deleteFAQ(id: string) {
  return prisma.fAQ.delete({
    where: { id },
  });
}

// ========================================
// Public API
// ========================================

/**
 * Get FAQ categories with questions formatted for public display
 * Provides default values for icon and description if not set
 */
export async function getPublicFAQs(): Promise<PublicFAQCategory[]> {
  if (!isDbAvailable) return defaultFAQCategories;

  try {
    const categories = await prisma.fAQCategory.findMany({
      include: {
        questions: {
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            question: true,
            answer: true,
          },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    if (categories.length === 0) return defaultFAQCategories;

    return categories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      icon: category.icon ?? 'HelpCircle',
      description: category.description ?? '',
      questions: category.questions,
    }));
  } catch (error) {
    console.warn('Failed to fetch FAQs, using defaults:', error);
    return defaultFAQCategories;
  }
}

// ========================================
// Cached Public API
// ========================================

export const getCachedFAQs = createCachedFn(
  getPublicFAQs,
  ['public-faqs'],
  [CACHE_TAGS.FAQS],
  CACHE_DURATIONS.CONTENT
);
