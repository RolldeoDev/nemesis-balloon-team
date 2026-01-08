'use client';

// ========================================
// Salt Lake Soaring - FAQ Questions Client
// ========================================

import { useState } from 'react';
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
  question: string;
  answer: string;
  sortOrder: number;
};

// ========================================
// Component
// ========================================

interface FAQQuestionsClientProps {
  category: FAQCategory;
}

export default function FAQQuestionsClient({ category: initialCategory }: FAQQuestionsClientProps) {
  const { showToast } = useToast();

  // State
  const [category, setCategory] = useState<FAQCategory>(initialCategory);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFAQ, setEditingFAQ] = useState<FAQ | null>(null);
  const [deleteFAQ, setDeleteFAQ] = useState<FAQ | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    question: '',
    answer: '',
    sortOrder: 0,
  });

  // Reset form when modal opens/closes
  const openCreateModal = () => {
    setEditingFAQ(null);
    setFormData({
      question: '',
      answer: '',
      sortOrder: category.questions.length,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (faq: FAQ) => {
    setEditingFAQ(faq);
    setFormData({
      question: faq.question,
      answer: faq.answer,
      sortOrder: faq.sortOrder,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingFAQ(null);
    setFormData({
      question: '',
      answer: '',
      sortOrder: 0,
    });
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.question.trim()) {
      showToast('error', 'Question is required');
      return;
    }

    if (!formData.answer.trim()) {
      showToast('error', 'Answer is required');
      return;
    }

    setIsSubmitting(true);

    try {
      if (editingFAQ) {
        // Update existing FAQ
        const payload = {
          question: formData.question.trim(),
          answer: formData.answer.trim(),
          sortOrder: formData.sortOrder,
        };

        const response = await fetch(`/api/admin/faqs/${editingFAQ.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to update question');
        }

        const updatedFAQ = await response.json();
        setCategory((prev) => ({
          ...prev,
          questions: prev.questions.map((faq) =>
            faq.id === updatedFAQ.id
              ? { id: updatedFAQ.id, question: updatedFAQ.question, answer: updatedFAQ.answer, sortOrder: updatedFAQ.sortOrder }
              : faq
          ),
        }));
        showToast('success', 'Question updated successfully');
      } else {
        // Create new FAQ
        const payload = {
          categoryId: category.id,
          question: formData.question.trim(),
          answer: formData.answer.trim(),
          sortOrder: formData.sortOrder,
        };

        const response = await fetch('/api/admin/faqs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to create question');
        }

        const newFAQ = await response.json();
        setCategory((prev) => ({
          ...prev,
          questions: [
            ...prev.questions,
            { id: newFAQ.id, question: newFAQ.question, answer: newFAQ.answer, sortOrder: newFAQ.sortOrder },
          ],
        }));
        showToast('success', 'Question created successfully');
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
    if (!deleteFAQ) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/admin/faqs/${deleteFAQ.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete question');
      }

      setCategory((prev) => ({
        ...prev,
        questions: prev.questions.filter((faq) => faq.id !== deleteFAQ.id),
      }));
      showToast('success', 'Question deleted successfully');
      setDeleteFAQ(null);
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns
  const columns: Column<FAQ>[] = [
    {
      key: 'question',
      header: 'Question',
      render: (faq) => (
        <div className="line-clamp-2 text-earth-900">{faq.question}</div>
      ),
    },
    {
      key: 'answer',
      header: 'Answer',
      render: (faq) => (
        <div className="line-clamp-2 text-earth-500">{faq.answer}</div>
      ),
    },
    {
      key: 'sortOrder',
      header: 'Order',
      sortable: true,
      width: '80px',
    },
  ];

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="mb-4">
        <ol className="flex items-center text-sm text-earth-600">
          <li>
            <Link href="/admin/faqs" className="hover:text-sunrise-600 transition-colors">
              FAQ Categories
            </Link>
          </li>
          <li className="mx-2">/</li>
          <li className="text-earth-900 font-medium">{category.name}</li>
        </ol>
      </nav>

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold text-earth-900">{category.name}</h1>
          <p className="text-earth-600 mt-1">
            {category.questions.length} question{category.questions.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button onClick={openCreateModal}>Add Question</Button>
      </div>

      {/* Questions Table */}
      <Card padding="none">
        <div className="p-6 border-b border-earth-200">
          <h2 className="text-lg font-semibold text-earth-900">Questions</h2>
          <p className="text-sm text-earth-600 mt-1">
            Manage questions and answers in this category
          </p>
        </div>
        <div className="p-6">
          <DataTable
            columns={columns}
            data={category.questions}
            keyField="id"
            onEdit={openEditModal}
            onDelete={(faq) => setDeleteFAQ(faq)}
            emptyMessage="No questions found. Create one to get started."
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
              {editingFAQ ? 'Edit Question' : 'Add Question'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Question */}
              <div>
                <Label htmlFor="question" required>
                  Question
                </Label>
                <Input
                  id="question"
                  type="text"
                  value={formData.question}
                  onChange={(e) => setFormData((prev) => ({ ...prev, question: e.target.value }))}
                  placeholder="e.g., What are your hours of operation?"
                  disabled={isSubmitting}
                />
              </div>

              {/* Answer */}
              <div>
                <Label htmlFor="answer" required>
                  Answer
                </Label>
                <Textarea
                  id="answer"
                  value={formData.answer}
                  onChange={(e) => setFormData((prev) => ({ ...prev, answer: e.target.value }))}
                  placeholder="Provide a detailed answer..."
                  rows={6}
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
                  {editingFAQ ? 'Update Question' : 'Add Question'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteFAQ}
        onClose={() => setDeleteFAQ(null)}
        onConfirm={handleDelete}
        title="Delete Question"
        message={
          deleteFAQ
            ? `Are you sure you want to delete this question? This action cannot be undone.`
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
