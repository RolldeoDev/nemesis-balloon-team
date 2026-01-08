'use client';

// ========================================
// Salt Lake Soaring - Services Client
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
  ImagePicker,
  useToast,
} from '@/components/admin';
import type { Column } from '@/components/admin';
import { getImageUrl } from '@/lib/image-url';

// ========================================
// Types
// ========================================

type ServiceImage = {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  width: number | null;
  height: number | null;
  size: number;
  uploadedBy: string;
  createdAt: Date;
};

type Service = {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: number;
  priceNote: string | null;
  duration: string;
  includes: string; // JSON string
  highlights: string; // JSON string
  imageId: string | null;
  image: ServiceImage | null;
  featured: boolean;
  bookingUrl: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
};

type FormData = {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: number;
  priceNote: string;
  duration: string;
  includes: string[];
  highlights: string[];
  imageId: string | null;
  imageUrl: string | null;
  featured: boolean;
  bookingUrl: string;
  sortOrder: number;
};

// ========================================
// Utility Functions
// ========================================

function parseJsonArray(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getServiceImageUrl(service: Service): string | null {
  if (service.image) {
    return getImageUrl(service.image.filename);
  }
  return null;
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function formatPrice(price: number): string {
  if (price === 0) {
    return 'Contact us';
  }
  return `$${price.toLocaleString()}`;
}

// ========================================
// Component
// ========================================

interface ServicesClientProps {
  initialServices: Service[];
}

export default function ServicesClient({ initialServices }: ServicesClientProps) {
  const { showToast } = useToast();

  // State
  const [services, setServices] = useState<Service[]>(initialServices);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [deleteService, setDeleteService] = useState<Service | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedImageId, setUploadedImageId] = useState<string | null>(null);
  const [originalImageId, setOriginalImageId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    slug: '',
    tagline: '',
    description: '',
    price: 0,
    priceNote: '',
    duration: '',
    includes: [],
    highlights: [],
    imageId: null,
    imageUrl: null,
    featured: false,
    bookingUrl: '',
    sortOrder: 0,
  });

  // Reset form when modal opens/closes
  const openCreateModal = () => {
    setEditingService(null);
    setOriginalImageId(null);
    setUploadedImageId(null);
    setFormData({
      name: '',
      slug: '',
      tagline: '',
      description: '',
      price: 0,
      priceNote: '',
      duration: '',
      includes: [''],
      highlights: [''],
      imageId: null,
      imageUrl: null,
      featured: false,
      bookingUrl: '',
      sortOrder: services.length,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (service: Service) => {
    setEditingService(service);
    setOriginalImageId(service.imageId);
    setUploadedImageId(null);
    const includes = parseJsonArray(service.includes);
    const highlights = parseJsonArray(service.highlights);
    setFormData({
      name: service.name,
      slug: service.slug,
      tagline: service.tagline,
      description: service.description,
      price: service.price,
      priceNote: service.priceNote || '',
      duration: service.duration,
      includes: includes.length > 0 ? includes : [''],
      highlights: highlights.length > 0 ? highlights : [''],
      imageId: service.imageId,
      imageUrl: getServiceImageUrl(service),
      featured: service.featured,
      bookingUrl: service.bookingUrl,
      sortOrder: service.sortOrder,
    });
    setIsModalOpen(true);
  };

  const closeModal = async () => {
    // Clean up orphaned image if user uploaded one but cancelled
    if (uploadedImageId && uploadedImageId !== originalImageId) {
      try {
        await fetch('/api/admin/images/cleanup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageId: uploadedImageId }),
        });
      } catch (error) {
        console.error('Failed to cleanup orphaned image:', error);
      }
    }

    setIsModalOpen(false);
    setEditingService(null);
    setUploadedImageId(null);
    setOriginalImageId(null);
    setFormData({
      name: '',
      slug: '',
      tagline: '',
      description: '',
      price: 0,
      priceNote: '',
      duration: '',
      includes: [],
      highlights: [],
      imageId: null,
      imageUrl: null,
      featured: false,
      bookingUrl: '',
      sortOrder: 0,
    });
  };

  // Handle name change with auto-slug generation
  const handleNameChange = (name: string) => {
    setFormData((prev) => ({
      ...prev,
      name,
      // Only auto-generate slug if we're creating (not editing) or slug hasn't been manually edited
      slug: !editingService ? generateSlug(name) : prev.slug,
    }));
  };

  // Includes management
  const addInclude = () => {
    setFormData((prev) => ({
      ...prev,
      includes: [...prev.includes, ''],
    }));
  };

  const removeInclude = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      includes: prev.includes.filter((_, i) => i !== index),
    }));
  };

  const updateInclude = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      includes: prev.includes.map((item, i) => (i === index ? value : item)),
    }));
  };

  // Highlights management
  const addHighlight = () => {
    setFormData((prev) => ({
      ...prev,
      highlights: [...prev.highlights, ''],
    }));
  };

  const removeHighlight = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((_, i) => i !== index),
    }));
  };

  const updateHighlight = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      highlights: prev.highlights.map((item, i) => (i === index ? value : item)),
    }));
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

    if (!formData.tagline.trim()) {
      showToast('error', 'Tagline is required');
      return;
    }

    if (!formData.description.trim()) {
      showToast('error', 'Description is required');
      return;
    }

    if (!formData.duration.trim()) {
      showToast('error', 'Duration is required');
      return;
    }

    if (!formData.bookingUrl.trim()) {
      showToast('error', 'Booking URL is required');
      return;
    }

    setIsSubmitting(true);

    try {
      // Filter out empty includes and highlights
      const includes = formData.includes.filter((item) => item.trim() !== '');
      const highlights = formData.highlights.filter((item) => item.trim() !== '');

      const payload = {
        name: formData.name.trim(),
        slug: formData.slug.trim(),
        tagline: formData.tagline.trim(),
        description: formData.description.trim(),
        price: formData.price,
        priceNote: formData.priceNote.trim() || null,
        duration: formData.duration.trim(),
        includes,
        highlights,
        imageId: formData.imageId,
        featured: formData.featured,
        bookingUrl: formData.bookingUrl.trim(),
        sortOrder: formData.sortOrder,
      };

      if (editingService) {
        // Update existing service
        const response = await fetch(`/api/admin/services/${editingService.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to update service');
        }

        const updatedService = await response.json();
        setServices((prev) =>
          prev.map((s) => (s.id === updatedService.id ? updatedService : s))
        );
        showToast('success', 'Service updated successfully');
      } else {
        // Create new service
        const response = await fetch('/api/admin/services', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to create service');
        }

        const newService = await response.json();
        setServices((prev) => [...prev, newService]);
        showToast('success', 'Service created successfully');
      }

      // Clear uploadedImageId before closing to prevent cleanup of saved image
      setUploadedImageId(null);
      closeModal();
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!deleteService) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/admin/services/${deleteService.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete service');
      }

      setServices((prev) => prev.filter((s) => s.id !== deleteService.id));
      showToast('success', 'Service deleted successfully');
      setDeleteService(null);
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns
  const columns: Column<Service>[] = [
    {
      key: 'name',
      header: 'Name',
      sortable: true,
    },
    {
      key: 'slug',
      header: 'Slug',
      render: (service) => (
        <span className="font-mono text-sm text-earth-600">{service.slug}</span>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      render: (service) => (
        <span className="font-medium">{formatPrice(service.price)}</span>
      ),
    },
    {
      key: 'featured',
      header: 'Featured',
      render: (service) =>
        service.featured ? (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-sunrise-100 text-sunrise-800">
            Featured
          </span>
        ) : (
          <span className="text-earth-400">-</span>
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
        <h1 className="text-3xl font-heading font-bold text-earth-900">Services Management</h1>
        <Button onClick={openCreateModal}>Add Service</Button>
      </div>

      {/* Services Table */}
      <Card padding="none">
        <div className="p-6 border-b border-earth-200">
          <h2 className="text-lg font-semibold text-earth-900">Services</h2>
          <p className="text-sm text-earth-600 mt-1">
            Manage glider ride packages and services
          </p>
        </div>
        <div className="p-6">
          <DataTable
            columns={columns}
            data={services}
            keyField="id"
            onEdit={openEditModal}
            onDelete={(service) => setDeleteService(service)}
            emptyMessage="No services found. Create one to get started."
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
          <div className="relative bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-heading font-semibold text-earth-900 mb-6">
              {editingService ? 'Edit Service' : 'Create Service'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Image */}
              <ImagePicker
                label="Service Image"
                name="image"
                value={formData.imageUrl}
                onChange={(imageId, imageUrl) => {
                  // Track newly uploaded image for cleanup if cancelled
                  if (imageId && imageId !== originalImageId) {
                    setUploadedImageId(imageId);
                  }
                  setFormData((prev) => ({ ...prev, imageId, imageUrl }));
                }}
              />

              {/* Name */}
              <div>
                <Label htmlFor="name" required>
                  Name
                </Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g., Discovery Flight"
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
                  placeholder="e.g., discovery-flight"
                  disabled={isSubmitting}
                />
                <p className="mt-1 text-xs text-earth-500">
                  URL-friendly identifier (auto-generated from name)
                </p>
              </div>

              {/* Tagline */}
              <div>
                <Label htmlFor="tagline" required>
                  Tagline
                </Label>
                <Input
                  id="tagline"
                  type="text"
                  value={formData.tagline}
                  onChange={(e) => setFormData((prev) => ({ ...prev, tagline: e.target.value }))}
                  placeholder="e.g., Experience the thrill of soaring"
                  disabled={isSubmitting}
                />
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description" required>
                  Description
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Detailed description of the service..."
                  rows={4}
                  disabled={isSubmitting}
                />
              </div>

              {/* Price and Price Note */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Price ($)</Label>
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    step="1"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, price: parseInt(e.target.value) || 0 }))
                    }
                    placeholder="0"
                    disabled={isSubmitting}
                  />
                  <p className="mt-1 text-xs text-earth-500">
                    Enter 0 for &quot;Contact us&quot; pricing
                  </p>
                </div>
                <div>
                  <Label htmlFor="priceNote">Price Note</Label>
                  <Input
                    id="priceNote"
                    type="text"
                    value={formData.priceNote}
                    onChange={(e) => setFormData((prev) => ({ ...prev, priceNote: e.target.value }))}
                    placeholder="e.g., per person"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Duration */}
              <div>
                <Label htmlFor="duration" required>
                  Duration
                </Label>
                <Input
                  id="duration"
                  type="text"
                  value={formData.duration}
                  onChange={(e) => setFormData((prev) => ({ ...prev, duration: e.target.value }))}
                  placeholder="e.g., 20-30 minutes"
                  disabled={isSubmitting}
                />
              </div>

              {/* Booking URL */}
              <div>
                <Label htmlFor="bookingUrl" required>
                  Booking URL
                </Label>
                <Input
                  id="bookingUrl"
                  type="text"
                  value={formData.bookingUrl}
                  onChange={(e) => setFormData((prev) => ({ ...prev, bookingUrl: e.target.value }))}
                  placeholder="e.g., https://booking.example.com/discovery"
                  disabled={isSubmitting}
                />
              </div>

              {/* Featured */}
              <div className="flex items-center gap-3">
                <input
                  id="featured"
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData((prev) => ({ ...prev, featured: e.target.checked }))}
                  disabled={isSubmitting}
                  className="h-4 w-4 rounded border-earth-300 text-sunrise-600 focus:ring-sunrise-500"
                />
                <Label htmlFor="featured" className="mb-0">
                  Featured Service
                </Label>
              </div>

              {/* Includes */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Includes</Label>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={addInclude}
                    disabled={isSubmitting}
                  >
                    Add Item
                  </Button>
                </div>
                <div className="space-y-2">
                  {formData.includes.map((item, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        type="text"
                        value={item}
                        onChange={(e) => updateInclude(index, e.target.value)}
                        placeholder="e.g., Pre-flight briefing"
                        disabled={isSubmitting}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeInclude(index)}
                        disabled={isSubmitting || formData.includes.length <= 1}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </Button>
                    </div>
                  ))}
                </div>
                <p className="mt-1 text-xs text-earth-500">
                  List what is included in this service
                </p>
              </div>

              {/* Highlights */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Highlights</Label>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={addHighlight}
                    disabled={isSubmitting}
                  >
                    Add Highlight
                  </Button>
                </div>
                <div className="space-y-2">
                  {formData.highlights.map((item, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        type="text"
                        value={item}
                        onChange={(e) => updateHighlight(index, e.target.value)}
                        placeholder="e.g., Stunning mountain views"
                        disabled={isSubmitting}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeHighlight(index)}
                        disabled={isSubmitting || formData.highlights.length <= 1}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </Button>
                    </div>
                  ))}
                </div>
                <p className="mt-1 text-xs text-earth-500">
                  Key selling points or features
                </p>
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
                  {editingService ? 'Update Service' : 'Create Service'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteService}
        onClose={() => setDeleteService(null)}
        onConfirm={handleDelete}
        title="Delete Service"
        message={
          deleteService
            ? `Are you sure you want to delete "${deleteService.name}"? This action cannot be undone.`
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
