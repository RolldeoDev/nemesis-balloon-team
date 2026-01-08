'use client';

// ========================================
// Salt Lake Soaring - Testimonials Client
// ========================================

import { useState } from 'react';
import {
  Button,
  Card,
  DataTable,
  ConfirmDialog,
  Input,
  Label,
  Textarea,
  Select,
  useToast,
} from '@/components/admin';
import type { Column } from '@/components/admin';

// ========================================
// Types
// ========================================

type Testimonial = {
  id: string;
  name: string;
  location: string;
  rating: number;
  text: string;
  date: Date;
  flightType: string | null;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
};

type FormData = {
  name: string;
  location: string;
  rating: string;
  text: string;
  date: string;
  flightType: string;
  sortOrder: number;
};

// ========================================
// Utility Functions
// ========================================

function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatDateForInput(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString().split('T')[0];
}

function renderStars(rating: number): string {
  return '\u2605'.repeat(rating) + '\u2606'.repeat(5 - rating);
}

// ========================================
// Component
// ========================================

interface TestimonialsClientProps {
  initialTestimonials: Testimonial[];
}

export default function TestimonialsClient({ initialTestimonials }: TestimonialsClientProps) {
  const { showToast } = useToast();

  // State
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initialTestimonials);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [deleteTestimonial, setDeleteTestimonial] = useState<Testimonial | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    location: '',
    rating: '5',
    text: '',
    date: formatDateForInput(new Date()),
    flightType: '',
    sortOrder: 0,
  });

  // Rating options
  const ratingOptions = [
    { value: '5', label: '5 - Excellent' },
    { value: '4', label: '4 - Very Good' },
    { value: '3', label: '3 - Good' },
    { value: '2', label: '2 - Fair' },
    { value: '1', label: '1 - Poor' },
  ];

  // Reset form when modal opens/closes
  const openCreateModal = () => {
    setEditingTestimonial(null);
    setFormData({
      name: '',
      location: '',
      rating: '5',
      text: '',
      date: formatDateForInput(new Date()),
      flightType: '',
      sortOrder: testimonials.length,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (testimonial: Testimonial) => {
    setEditingTestimonial(testimonial);
    setFormData({
      name: testimonial.name,
      location: testimonial.location,
      rating: testimonial.rating.toString(),
      text: testimonial.text,
      date: formatDateForInput(testimonial.date),
      flightType: testimonial.flightType || '',
      sortOrder: testimonial.sortOrder,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTestimonial(null);
    setFormData({
      name: '',
      location: '',
      rating: '5',
      text: '',
      date: formatDateForInput(new Date()),
      flightType: '',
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

    if (!formData.location.trim()) {
      showToast('error', 'Location is required');
      return;
    }

    if (!formData.text.trim()) {
      showToast('error', 'Testimonial text is required');
      return;
    }

    if (!formData.date) {
      showToast('error', 'Date is required');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name: formData.name.trim(),
        location: formData.location.trim(),
        rating: parseInt(formData.rating),
        text: formData.text.trim(),
        date: formData.date,
        flightType: formData.flightType.trim() || undefined,
        sortOrder: formData.sortOrder,
      };

      if (editingTestimonial) {
        // Update existing testimonial
        const response = await fetch(`/api/admin/testimonials/${editingTestimonial.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to update testimonial');
        }

        const updatedTestimonial = await response.json();
        setTestimonials((prev) =>
          prev.map((t) => (t.id === updatedTestimonial.id ? updatedTestimonial : t))
        );
        showToast('success', 'Testimonial updated successfully');
      } else {
        // Create new testimonial
        const response = await fetch('/api/admin/testimonials', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to create testimonial');
        }

        const newTestimonial = await response.json();
        setTestimonials((prev) => [...prev, newTestimonial]);
        showToast('success', 'Testimonial created successfully');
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
    if (!deleteTestimonial) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/admin/testimonials/${deleteTestimonial.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete testimonial');
      }

      setTestimonials((prev) => prev.filter((t) => t.id !== deleteTestimonial.id));
      showToast('success', 'Testimonial deleted successfully');
      setDeleteTestimonial(null);
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns
  const columns: Column<Testimonial>[] = [
    {
      key: 'name',
      header: 'Name',
      sortable: true,
    },
    {
      key: 'location',
      header: 'Location',
    },
    {
      key: 'rating',
      header: 'Rating',
      render: (testimonial) => (
        <span className="text-sunrise-500" title={`${testimonial.rating}/5`}>
          {renderStars(testimonial.rating)}
        </span>
      ),
    },
    {
      key: 'flightType',
      header: 'Flight Type',
      render: (testimonial) => (
        <span className="text-earth-600">{testimonial.flightType || '-'}</span>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (testimonial) => (
        <span className="text-earth-600">{formatDate(testimonial.date)}</span>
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
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-heading font-bold text-earth-900">Testimonials Management</h1>
        <Button onClick={openCreateModal}>Add Testimonial</Button>
      </div>

      {/* Testimonials Table */}
      <Card padding="none">
        <div className="p-6 border-b border-earth-200">
          <h2 className="text-lg font-semibold text-earth-900">Customer Testimonials</h2>
          <p className="text-sm text-earth-600 mt-1">
            Manage customer reviews and testimonials
          </p>
        </div>
        <div className="p-6">
          <DataTable
            columns={columns}
            data={testimonials}
            keyField="id"
            onEdit={openEditModal}
            onDelete={(testimonial) => setDeleteTestimonial(testimonial)}
            emptyMessage="No testimonials found. Create one to get started."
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
          <div className="relative bg-white rounded-xl shadow-xl max-w-lg w-full mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-heading font-semibold text-earth-900 mb-6">
              {editingTestimonial ? 'Edit Testimonial' : 'Create Testimonial'}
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
                  placeholder="e.g., John Smith"
                  disabled={isSubmitting}
                />
              </div>

              {/* Location */}
              <div>
                <Label htmlFor="location" required>
                  Location
                </Label>
                <Input
                  id="location"
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
                  placeholder="e.g., Salt Lake City, UT"
                  disabled={isSubmitting}
                />
              </div>

              {/* Rating */}
              <div>
                <Label htmlFor="rating" required>
                  Rating
                </Label>
                <Select
                  id="rating"
                  value={formData.rating}
                  onChange={(e) => setFormData((prev) => ({ ...prev, rating: e.target.value }))}
                  options={ratingOptions}
                  disabled={isSubmitting}
                />
              </div>

              {/* Text */}
              <div>
                <Label htmlFor="text" required>
                  Testimonial
                </Label>
                <Textarea
                  id="text"
                  value={formData.text}
                  onChange={(e) => setFormData((prev) => ({ ...prev, text: e.target.value }))}
                  placeholder="The customer's testimonial..."
                  rows={4}
                  disabled={isSubmitting}
                />
              </div>

              {/* Date */}
              <div>
                <Label htmlFor="date" required>
                  Date
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))}
                  disabled={isSubmitting}
                />
              </div>

              {/* Flight Type */}
              <div>
                <Label htmlFor="flightType">Flight Type</Label>
                <Input
                  id="flightType"
                  type="text"
                  value={formData.flightType}
                  onChange={(e) => setFormData((prev) => ({ ...prev, flightType: e.target.value }))}
                  placeholder="e.g., Discovery Flight, Scenic Tour"
                  disabled={isSubmitting}
                />
                <p className="mt-1 text-xs text-earth-500">Optional</p>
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
                <p className="mt-1 text-xs text-earth-500">Lower numbers appear first</p>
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
                  {editingTestimonial ? 'Update Testimonial' : 'Create Testimonial'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTestimonial}
        onClose={() => setDeleteTestimonial(null)}
        onConfirm={handleDelete}
        title="Delete Testimonial"
        message={
          deleteTestimonial
            ? `Are you sure you want to delete the testimonial from "${deleteTestimonial.name}"? This action cannot be undone.`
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
