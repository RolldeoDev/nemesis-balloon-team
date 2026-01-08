'use client';

// ========================================
// Salt Lake Soaring - FAQ Categories Client
// ========================================

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Button,
  Card,
  DataTable,
  ConfirmDialog,
  Input,
  Label,
  Textarea,
  useToast,
} from '@/components/admin';
import type { Column } from '@/components/admin';

// ========================================
// Types
// ========================================

type FAQ = {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
};

type FAQCategory = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  description: string | null;
  sortOrder: number;
  questions: FAQ[];
  createdAt: Date;
  updatedAt: Date;
};

type FormData = {
  name: string;
  slug: string;
  icon: string;
  description: string;
  sortOrder: number;
};

// ========================================
// Utility Functions
// ========================================

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ========================================
// Component
// ========================================

interface FAQCategoriesClientProps {
  initialCategories: FAQCategory[];
}

export default function FAQCategoriesClient({ initialCategories }: FAQCategoriesClientProps) {
  const { showToast } = useToast();

  // State
  const [categories, setCategories] = useState<FAQCategory[]>(initialCategories);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<FAQCategory | null>(null);
  const [deleteCategory, setDeleteCategory] = useState<FAQCategory | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    slug: '',
    icon: '',
    description: '',
    sortOrder: 0,
  });

  // Auto-generate slug from name
  useEffect(() => {
    if (!editingCategory && formData.name) {
      setFormData((prev) => ({
        ...prev,
        slug: generateSlug(prev.name),
      }));
    }
  }, [formData.name, editingCategory]);

  // Reset form when modal opens/closes
  const openCreateModal = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      slug: '',
      icon: '',
      description: '',
      sortOrder: categories.length,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (category: FAQCategory) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      icon: category.icon || '',
      description: category.description || '',
      sortOrder: category.sortOrder,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
    setFormData({
      name: '',
      slug: '',
      icon: '',
      description: '',
      sortOrder: 0,
    });
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      showToast('error', 'Name is required');
      return;
    }

    if (!formData.slug.trim()) {
      showToast('error', 'Slug is required');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name: formData.name.trim(),
        slug: formData.slug.trim(),
        icon: formData.icon.trim() || undefined,
        description: formData.description.trim() || undefined,
        sortOrder: formData.sortOrder,
      };

      if (editingCategory) {
        // Update existing category
        const response = await fetch(`/api/admin/faq-categories/${editingCategory.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to update category');
        }

        const updatedCategory = await response.json();
        setCategories((prev) =>
          prev.map((cat) => (cat.id === updatedCategory.id ? updatedCategory : cat))
        );
        showToast('success', 'Category updated successfully');
      } else {
        // Create new category
        const response = await fetch('/api/admin/faq-categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to create category');
        }

        const newCategory = await response.json();
        setCategories((prev) => [...prev, newCategory]);
        showToast('success', 'Category created successfully');
      }

      closeModal();
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!deleteCategory) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/admin/faq-categories/${deleteCategory.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete category');
      }

      setCategories((prev) => prev.filter((cat) => cat.id !== deleteCategory.id));
      showToast('success', 'Category deleted successfully');
      setDeleteCategory(null);
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns
  const columns: Column<FAQCategory>[] = [
    {
      key: 'name',
      header: 'Name',
      sortable: true,
    },
    {
      key: 'slug',
      header: 'Slug',
      render: (category) => (
        <code className="px-2 py-1 bg-earth-100 rounded text-sm">{category.slug}</code>
      ),
    },
    {
      key: 'icon',
      header: 'Icon',
      render: (category) => (
        <span className="text-earth-600">{category.icon || '-'}</span>
      ),
    },
    {
      key: 'questions',
      header: 'Questions',
      render: (category) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-100 text-sky-800">
          {category.questions.length}
        </span>
      ),
    },
    {
      key: 'sortOrder',
      header: 'Order',
      sortable: true,
      width: '80px',
    },
    {
      key: 'actions',
      header: '',
      width: '140px',
      render: (category) => (
        <Link
          href={`/admin/faqs/${category.id}`}
          className="text-sm text-sunrise-600 hover:text-sunrise-700 font-medium"
        >
          Manage Questions
        </Link>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-heading font-bold text-earth-900">FAQ Management</h1>
        <Button onClick={openCreateModal}>Add Category</Button>
      </div>

      {/* Categories Table */}
      <Card padding="none">
        <div className="p-6 border-b border-earth-200">
          <h2 className="text-lg font-semibold text-earth-900">FAQ Categories</h2>
          <p className="text-sm text-earth-600 mt-1">
            Manage FAQ categories and their questions
          </p>
        </div>
        <div className="p-6">
          <DataTable
            columns={columns}
            data={categories}
            keyField="id"
            onEdit={openEditModal}
            onDelete={(category) => setDeleteCategory(category)}
            emptyMessage="No FAQ categories found. Create one to get started."
          />
        </div>
      </Card>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => !isSubmitting && closeModal()}
          />

          {/* Modal */}
          <div className="relative bg-white rounded-xl shadow-xl max-w-lg w-full mx-4 p-6">
            <h2 className="text-xl font-heading font-semibold text-earth-900 mb-6">
              {editingCategory ? 'Edit Category' : 'Create Category'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <Label htmlFor="name" required>
                  Name
                </Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., General Questions"
                  disabled={isSubmitting}
                />
              </div>

              {/* Slug */}
              <div>
                <Label htmlFor="slug" required>
                  Slug
                </Label>
                <Input
                  id="slug"
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
                  placeholder="e.g., general-questions"
                  disabled={isSubmitting}
                />
                <p className="mt-1 text-xs text-earth-500">
                  URL-friendly identifier (auto-generated from name)
                </p>
              </div>

              {/* Icon */}
              <div>
                <Label htmlFor="icon">Icon</Label>
                <Input
                  id="icon"
                  type="text"
                  value={formData.icon}
                  onChange={(e) => setFormData((prev) => ({ ...prev, icon: e.target.value }))}
                  placeholder="e.g., HelpCircle"
                  disabled={isSubmitting}
                />
                <p className="mt-1 text-xs text-earth-500">
                  Lucide icon name (optional)
                </p>
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Brief description of this category..."
                  rows={3}
                  disabled={isSubmitting}
                />
              </div>

              {/* Sort Order */}
              <div>
                <Label htmlFor="sortOrder">Sort Order</Label>
                <Input
                  id="sortOrder"
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, sortOrder: parseInt(e.target.value) || 0 }))
                  }
                  disabled={isSubmitting}
                />
                <p className="mt-1 text-xs text-earth-500">
                  Lower numbers appear first
                </p>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={closeModal}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" loading={isSubmitting}>
                  {editingCategory ? 'Update Category' : 'Create Category'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteCategory}
        onClose={() => setDeleteCategory(null)}
        onConfirm={handleDelete}
        title="Delete Category"
        message={
          deleteCategory
            ? `Are you sure you want to delete "${deleteCategory.name}"? This will also delete all ${deleteCategory.questions.length} question(s) in this category. This action cannot be undone.`
            : ''
        }
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        loading={isSubmitting}
      />
    </div>
  );
}
