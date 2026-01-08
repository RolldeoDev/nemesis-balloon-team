# Phase 3: FAQ Content Management Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build complete CRUD functionality for FAQ Categories and FAQ Questions, replacing static data with database-driven content.

**Architecture:** Server-side data fetching with Prisma, API routes for mutations, admin pages using Phase 2 components (DataTable, FormField, ConfirmDialog, Toast).

**Tech Stack:** Next.js 16 App Router, Prisma 7, React 19, TypeScript, Tailwind CSS 4

---

## Task 1: Create FAQ Data Service

**Files:**
- Create: `src/lib/services/faq.ts`

**Step 1: Create the FAQ service with all data operations**

```typescript
import { prisma } from '@/lib/db';

// ========================================
// FAQ Category Operations
// ========================================

export async function getFAQCategories() {
  return prisma.fAQCategory.findMany({
    include: { questions: { orderBy: { sortOrder: 'asc' } } },
    orderBy: { sortOrder: 'asc' },
  });
}

export async function getFAQCategory(id: string) {
  return prisma.fAQCategory.findUnique({
    where: { id },
    include: { questions: { orderBy: { sortOrder: 'asc' } } },
  });
}

export async function createFAQCategory(data: {
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  sortOrder?: number;
}) {
  return prisma.fAQCategory.create({ data });
}

export async function updateFAQCategory(
  id: string,
  data: {
    name?: string;
    slug?: string;
    icon?: string;
    description?: string;
    sortOrder?: number;
  }
) {
  return prisma.fAQCategory.update({ where: { id }, data });
}

export async function deleteFAQCategory(id: string) {
  return prisma.fAQCategory.delete({ where: { id } });
}

// ========================================
// FAQ Question Operations
// ========================================

export async function getFAQs(categoryId?: string) {
  return prisma.fAQ.findMany({
    where: categoryId ? { categoryId } : undefined,
    include: { category: true },
    orderBy: [{ category: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
  });
}

export async function getFAQ(id: string) {
  return prisma.fAQ.findUnique({
    where: { id },
    include: { category: true },
  });
}

export async function createFAQ(data: {
  categoryId: string;
  question: string;
  answer: string;
  sortOrder?: number;
}) {
  return prisma.fAQ.create({
    data,
    include: { category: true },
  });
}

export async function updateFAQ(
  id: string,
  data: {
    categoryId?: string;
    question?: string;
    answer?: string;
    sortOrder?: number;
  }
) {
  return prisma.fAQ.update({
    where: { id },
    data,
    include: { category: true },
  });
}

export async function deleteFAQ(id: string) {
  return prisma.fAQ.delete({ where: { id } });
}

// ========================================
// Public API (for frontend)
// ========================================

export async function getPublicFAQs() {
  const categories = await prisma.fAQCategory.findMany({
    include: { questions: { orderBy: { sortOrder: 'asc' } } },
    orderBy: { sortOrder: 'asc' },
  });

  return categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    icon: cat.icon || 'info',
    description: cat.description || '',
    questions: cat.questions.map((q) => ({
      id: q.id,
      question: q.question,
      answer: q.answer,
    })),
  }));
}
```

**Step 2: Commit**

```bash
git add src/lib/services/faq.ts
git commit -m "feat(cms): add FAQ data service with CRUD operations"
```

---

## Task 2: Create FAQ Categories API Routes

**Files:**
- Create: `src/app/api/admin/faq-categories/route.ts`
- Create: `src/app/api/admin/faq-categories/[id]/route.ts`

**Step 1: Create the list/create route**

```typescript
// src/app/api/admin/faq-categories/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getFAQCategories, createFAQCategory } from '@/lib/services/faq';

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const categories = await getFAQCategories();
    return NextResponse.json(categories);
  } catch (error) {
    console.error('Failed to fetch FAQ categories:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { name, slug, icon, description, sortOrder } = body;

    if (!name || !slug) {
      return NextResponse.json({ error: 'Name and slug are required' }, { status: 400 });
    }

    const category = await createFAQCategory({
      name,
      slug,
      icon,
      description,
      sortOrder: sortOrder ?? 0,
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error('Failed to create FAQ category:', error);
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}
```

**Step 2: Create the single item route**

```typescript
// src/app/api/admin/faq-categories/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getFAQCategory, updateFAQCategory, deleteFAQCategory } from '@/lib/services/faq';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const category = await getFAQCategory(id);
    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }
    return NextResponse.json(category);
  } catch (error) {
    console.error('Failed to fetch FAQ category:', error);
    return NextResponse.json({ error: 'Failed to fetch category' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const { name, slug, icon, description, sortOrder } = body;

    const category = await updateFAQCategory(id, {
      name,
      slug,
      icon,
      description,
      sortOrder,
    });

    return NextResponse.json(category);
  } catch (error) {
    console.error('Failed to update FAQ category:', error);
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    await deleteFAQCategory(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete FAQ category:', error);
    return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
  }
}
```

**Step 3: Commit**

```bash
git add src/app/api/admin/faq-categories/
git commit -m "feat(cms): add FAQ categories API routes"
```

---

## Task 3: Create FAQs API Routes

**Files:**
- Create: `src/app/api/admin/faqs/route.ts`
- Create: `src/app/api/admin/faqs/[id]/route.ts`

**Step 1: Create the list/create route**

```typescript
// src/app/api/admin/faqs/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getFAQs, createFAQ } from '@/lib/services/faq';

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId') || undefined;
    const faqs = await getFAQs(categoryId);
    return NextResponse.json(faqs);
  } catch (error) {
    console.error('Failed to fetch FAQs:', error);
    return NextResponse.json({ error: 'Failed to fetch FAQs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { categoryId, question, answer, sortOrder } = body;

    if (!categoryId || !question || !answer) {
      return NextResponse.json(
        { error: 'Category, question, and answer are required' },
        { status: 400 }
      );
    }

    const faq = await createFAQ({
      categoryId,
      question,
      answer,
      sortOrder: sortOrder ?? 0,
    });

    return NextResponse.json(faq, { status: 201 });
  } catch (error) {
    console.error('Failed to create FAQ:', error);
    return NextResponse.json({ error: 'Failed to create FAQ' }, { status: 500 });
  }
}
```

**Step 2: Create the single item route**

```typescript
// src/app/api/admin/faqs/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getFAQ, updateFAQ, deleteFAQ } from '@/lib/services/faq';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const faq = await getFAQ(id);
    if (!faq) {
      return NextResponse.json({ error: 'FAQ not found' }, { status: 404 });
    }
    return NextResponse.json(faq);
  } catch (error) {
    console.error('Failed to fetch FAQ:', error);
    return NextResponse.json({ error: 'Failed to fetch FAQ' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const { categoryId, question, answer, sortOrder } = body;

    const faq = await updateFAQ(id, {
      categoryId,
      question,
      answer,
      sortOrder,
    });

    return NextResponse.json(faq);
  } catch (error) {
    console.error('Failed to update FAQ:', error);
    return NextResponse.json({ error: 'Failed to update FAQ' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    await deleteFAQ(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete FAQ:', error);
    return NextResponse.json({ error: 'Failed to delete FAQ' }, { status: 500 });
  }
}
```

**Step 3: Commit**

```bash
git add src/app/api/admin/faqs/
git commit -m "feat(cms): add FAQs API routes"
```

---

## Task 4: Create FAQ Categories Admin Page

**Files:**
- Create: `src/app/admin/faqs/page.tsx`
- Create: `src/app/admin/faqs/FAQCategoriesClient.tsx`

**Step 1: Create the server page component**

```typescript
// src/app/admin/faqs/page.tsx
import { getFAQCategories } from '@/lib/services/faq';
import FAQCategoriesClient from './FAQCategoriesClient';

export const metadata = {
  title: 'FAQ Management',
};

export default async function FAQsPage() {
  const categories = await getFAQCategories();

  return <FAQCategoriesClient initialCategories={categories} />;
}
```

**Step 2: Create the client component with full CRUD**

```typescript
// src/app/admin/faqs/FAQCategoriesClient.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  DataTable,
  ConfirmDialog,
  Input,
  Label,
  Textarea,
  useToast,
} from '@/components/admin';
import type { Column } from '@/components/admin';

interface FAQCategory {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  description: string | null;
  sortOrder: number;
  questions: { id: string }[];
}

interface Props {
  initialCategories: FAQCategory[];
}

export default function FAQCategoriesClient({ initialCategories }: Props) {
  const { showToast } = useToast();
  const [categories, setCategories] = useState(initialCategories);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<FAQCategory | null>(null);
  const [deleteCategory, setDeleteCategory] = useState<FAQCategory | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    icon: '',
    description: '',
    sortOrder: 0,
  });

  const columns: Column<FAQCategory>[] = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'slug', label: 'Slug', sortable: true },
    { key: 'icon', label: 'Icon' },
    {
      key: 'questions',
      label: 'Questions',
      render: (cat) => cat.questions.length,
    },
    { key: 'sortOrder', label: 'Order', sortable: true },
  ];

  function openCreateModal() {
    setEditingCategory(null);
    setFormData({ name: '', slug: '', icon: '', description: '', sortOrder: 0 });
    setIsModalOpen(true);
  }

  function openEditModal(category: FAQCategory) {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      icon: category.icon || '',
      description: category.description || '',
      sortOrder: category.sortOrder,
    });
    setIsModalOpen(true);
  }

  function generateSlug(name: string) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const url = editingCategory
        ? `/api/admin/faq-categories/${editingCategory.id}`
        : '/api/admin/faq-categories';

      const response = await fetch(url, {
        method: editingCategory ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to save category');
      }

      const savedCategory = await response.json();

      if (editingCategory) {
        setCategories((prev) =>
          prev.map((c) => (c.id === savedCategory.id ? savedCategory : c))
        );
        showToast('success', 'Category updated successfully');
      } else {
        setCategories((prev) => [...prev, savedCategory]);
        showToast('success', 'Category created successfully');
      }

      setIsModalOpen(false);
    } catch (error) {
      showToast('error', 'Failed to save category');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleteCategory) return;

    try {
      const response = await fetch(`/api/admin/faq-categories/${deleteCategory.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete category');
      }

      setCategories((prev) => prev.filter((c) => c.id !== deleteCategory.id));
      showToast('success', 'Category deleted successfully');
      setDeleteCategory(null);
    } catch (error) {
      showToast('error', 'Failed to delete category');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold text-earth-900">
            FAQ Management
          </h1>
          <p className="text-earth-600 mt-1">
            Manage FAQ categories and questions
          </p>
        </div>
        <Button onClick={openCreateModal}>Add Category</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Categories</CardTitle>
        </CardHeader>
        <DataTable
          data={categories}
          columns={columns}
          onEdit={openEditModal}
          onDelete={setDeleteCategory}
          actions={(category) => (
            <Link
              href={`/admin/faqs/${category.id}`}
              className="text-sm text-sunrise-600 hover:text-sunrise-700"
            >
              Manage Questions
            </Link>
          )}
        />
      </Card>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-heading font-bold text-earth-900 mb-4">
              {editingCategory ? 'Edit Category' : 'Add Category'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name" required>Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setFormData((prev) => ({
                      ...prev,
                      name,
                      slug: prev.slug || generateSlug(name),
                    }));
                  }}
                  required
                />
              </div>

              <div>
                <Label htmlFor="slug" required>Slug</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, slug: e.target.value }))
                  }
                  required
                />
              </div>

              <div>
                <Label htmlFor="icon">Icon</Label>
                <Input
                  id="icon"
                  value={formData.icon}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, icon: e.target.value }))
                  }
                  placeholder="e.g., shield, info, cloud"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  rows={2}
                />
              </div>

              <div>
                <Label htmlFor="sortOrder">Sort Order</Label>
                <Input
                  id="sortOrder"
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      sortOrder: parseInt(e.target.value) || 0,
                    }))
                  }
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" loading={isSubmitting}>
                  {editingCategory ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteCategory}
        title="Delete Category"
        message={`Are you sure you want to delete "${deleteCategory?.name}"? This will also delete all questions in this category.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteCategory(null)}
      />
    </div>
  );
}
```

**Step 3: Commit**

```bash
git add src/app/admin/faqs/
git commit -m "feat(cms): add FAQ categories admin page"
```

---

## Task 5: Create FAQ Questions Admin Page

**Files:**
- Create: `src/app/admin/faqs/[categoryId]/page.tsx`
- Create: `src/app/admin/faqs/[categoryId]/FAQQuestionsClient.tsx`

**Step 1: Create the server page component**

```typescript
// src/app/admin/faqs/[categoryId]/page.tsx
import { notFound } from 'next/navigation';
import { getFAQCategory } from '@/lib/services/faq';
import FAQQuestionsClient from './FAQQuestionsClient';

interface Props {
  params: Promise<{ categoryId: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { categoryId } = await params;
  const category = await getFAQCategory(categoryId);
  return {
    title: category ? `${category.name} Questions` : 'FAQ Questions',
  };
}

export default async function FAQQuestionsPage({ params }: Props) {
  const { categoryId } = await params;
  const category = await getFAQCategory(categoryId);

  if (!category) {
    notFound();
  }

  return <FAQQuestionsClient category={category} />;
}
```

**Step 2: Create the client component with full CRUD**

```typescript
// src/app/admin/faqs/[categoryId]/FAQQuestionsClient.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  DataTable,
  ConfirmDialog,
  Input,
  Label,
  Textarea,
  useToast,
} from '@/components/admin';
import type { Column } from '@/components/admin';

interface FAQ {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  categoryId: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  questions: FAQ[];
}

interface Props {
  category: Category;
}

export default function FAQQuestionsClient({ category: initialCategory }: Props) {
  const { showToast } = useToast();
  const [category, setCategory] = useState(initialCategory);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFAQ, setEditingFAQ] = useState<FAQ | null>(null);
  const [deleteFAQ, setDeleteFAQ] = useState<FAQ | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    question: '',
    answer: '',
    sortOrder: 0,
  });

  const columns: Column<FAQ>[] = [
    {
      key: 'question',
      label: 'Question',
      sortable: true,
      render: (faq) => (
        <span className="line-clamp-2">{faq.question}</span>
      ),
    },
    {
      key: 'answer',
      label: 'Answer',
      render: (faq) => (
        <span className="line-clamp-2 text-earth-500">{faq.answer}</span>
      ),
    },
    { key: 'sortOrder', label: 'Order', sortable: true },
  ];

  function openCreateModal() {
    setEditingFAQ(null);
    setFormData({ question: '', answer: '', sortOrder: 0 });
    setIsModalOpen(true);
  }

  function openEditModal(faq: FAQ) {
    setEditingFAQ(faq);
    setFormData({
      question: faq.question,
      answer: faq.answer,
      sortOrder: faq.sortOrder,
    });
    setIsModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const url = editingFAQ
        ? `/api/admin/faqs/${editingFAQ.id}`
        : '/api/admin/faqs';

      const response = await fetch(url, {
        method: editingFAQ ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          categoryId: category.id,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save FAQ');
      }

      const savedFAQ = await response.json();

      if (editingFAQ) {
        setCategory((prev) => ({
          ...prev,
          questions: prev.questions.map((q) =>
            q.id === savedFAQ.id ? savedFAQ : q
          ),
        }));
        showToast('success', 'Question updated successfully');
      } else {
        setCategory((prev) => ({
          ...prev,
          questions: [...prev.questions, savedFAQ],
        }));
        showToast('success', 'Question created successfully');
      }

      setIsModalOpen(false);
    } catch (error) {
      showToast('error', 'Failed to save question');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleteFAQ) return;

    try {
      const response = await fetch(`/api/admin/faqs/${deleteFAQ.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete FAQ');
      }

      setCategory((prev) => ({
        ...prev,
        questions: prev.questions.filter((q) => q.id !== deleteFAQ.id),
      }));
      showToast('success', 'Question deleted successfully');
      setDeleteFAQ(null);
    } catch (error) {
      showToast('error', 'Failed to delete question');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-earth-500 mb-1">
            <Link href="/admin/faqs" className="hover:text-sunrise-600">
              FAQ Categories
            </Link>
            <span>/</span>
            <span>{category.name}</span>
          </div>
          <h1 className="text-2xl font-heading font-bold text-earth-900">
            {category.name} Questions
          </h1>
          <p className="text-earth-600 mt-1">
            {category.questions.length} question{category.questions.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button onClick={openCreateModal}>Add Question</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Questions</CardTitle>
        </CardHeader>
        <DataTable
          data={category.questions}
          columns={columns}
          onEdit={openEditModal}
          onDelete={setDeleteFAQ}
        />
      </Card>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-heading font-bold text-earth-900 mb-4">
              {editingFAQ ? 'Edit Question' : 'Add Question'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="question" required>Question</Label>
                <Input
                  id="question"
                  value={formData.question}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, question: e.target.value }))
                  }
                  required
                />
              </div>

              <div>
                <Label htmlFor="answer" required>Answer</Label>
                <Textarea
                  id="answer"
                  value={formData.answer}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, answer: e.target.value }))
                  }
                  rows={6}
                  required
                />
              </div>

              <div>
                <Label htmlFor="sortOrder">Sort Order</Label>
                <Input
                  id="sortOrder"
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      sortOrder: parseInt(e.target.value) || 0,
                    }))
                  }
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" loading={isSubmitting}>
                  {editingFAQ ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteFAQ}
        title="Delete Question"
        message={`Are you sure you want to delete this question?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteFAQ(null)}
      />
    </div>
  );
}
```

**Step 3: Commit**

```bash
git add src/app/admin/faqs/
git commit -m "feat(cms): add FAQ questions admin page"
```

---

## Task 6: Seed Database with Existing FAQ Data

**Files:**
- Modify: `prisma/seed.ts`

**Step 1: Add FAQ seeding to existing seed file**

Add the FAQ categories and questions from `src/data/faq.ts` to the seed file, importing and iterating over the static data.

**Step 2: Run the seed**

```bash
npx prisma db seed
```

**Step 3: Commit**

```bash
git add prisma/seed.ts
git commit -m "feat(cms): seed FAQ data from static content"
```

---

## Task 7: Update Public FAQ Page to Use Database

**Files:**
- Modify: `src/app/faq/page.tsx`

**Step 1: Update the FAQ page to fetch from database**

Replace the static import with a call to `getPublicFAQs()` from the FAQ service. The page should:
- Import `getPublicFAQs` from `@/lib/services/faq`
- Call `getPublicFAQs()` in the server component
- Pass the data to the template (structure is already compatible)

**Step 2: Verify the page still works**

```bash
npm run dev
# Visit http://localhost:3000/faq
```

**Step 3: Commit**

```bash
git add src/app/faq/page.tsx
git commit -m "feat(cms): switch FAQ page to database content"
```

---

## Task 8: Verify Build

**Step 1: Run TypeScript check**

```bash
npx tsc --noEmit
```

**Step 2: Run production build**

```bash
npm run build
```

**Step 3: Verify all routes are generated correctly**

Check that `/admin/faqs` and `/admin/faqs/[categoryId]` routes appear in the build output.

---

## Summary

After completing Phase 3, you will have:
- Full CRUD for FAQ Categories (create, read, update, delete)
- Full CRUD for FAQ Questions (create, read, update, delete)
- Admin UI at `/admin/faqs` for managing categories
- Admin UI at `/admin/faqs/[categoryId]` for managing questions per category
- Public FAQ page now pulls content from the database
- Database seeded with all existing static FAQ content
