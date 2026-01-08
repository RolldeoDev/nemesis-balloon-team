'use client';

// ========================================
// Salt Lake Soaring - Gallery Client Component
// ========================================

import { useState, useCallback } from 'react';
import Image from 'next/image';
import {
  Button,
  Card,
  ConfirmDialog,
  Input,
  Label,
  Select,
  ImagePicker,
  useToast,
} from '@/components/admin';
import { getImageUrl } from '@/lib/image-url';

// ========================================
// Types
// ========================================

type ImageRecord = {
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

type GalleryImage = {
  id: string;
  imageId: string;
  title: string | null;
  alt: string;
  category: string;
  featured: boolean;
  visible: boolean;
  sortOrder: number;
  image: ImageRecord;
  createdAt: Date;
  updatedAt: Date;
};

type FormData = {
  imageId: string;
  imageUrl: string | null;
  title: string;
  alt: string;
  category: string;
  featured: boolean;
  sortOrder: number;
};

// ========================================
// Constants
// ========================================

const CATEGORIES = [
  { value: 'flight', label: 'Flight' },
  { value: 'balloon', label: 'Balloon' },
  { value: 'landscape', label: 'Landscape' },
  { value: 'team', label: 'Team' },
  { value: 'celebration', label: 'Celebration' },
];

const CATEGORY_TABS = [
  { value: 'all', label: 'All' },
  ...CATEGORIES,
];

// ========================================
// Component
// ========================================

interface GalleryClientProps {
  initialImages: GalleryImage[];
}

export default function GalleryClient({ initialImages }: GalleryClientProps) {
  const { showToast } = useToast();

  // State
  const [images, setImages] = useState<GalleryImage[]>(initialImages);
  const [filteredCategory, setFilteredCategory] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingImage, setEditingImage] = useState<GalleryImage | null>(null);
  const [deleteImage, setDeleteImage] = useState<GalleryImage | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedImageId, setUploadedImageId] = useState<string | null>(null);
  const [originalImageId, setOriginalImageId] = useState<string | null>(null);
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());
  const [togglingVisibilityId, setTogglingVisibilityId] = useState<string | null>(null);

  const handleImageLoad = useCallback((imageId: string) => {
    setLoadedImages((prev) => new Set(prev).add(imageId));
  }, []);

  const [formData, setFormData] = useState<FormData>({
    imageId: '',
    imageUrl: null,
    title: '',
    alt: '',
    category: 'flight',
    featured: false,
    sortOrder: 0,
  });

  // Filter images by category
  const filteredImages =
    filteredCategory === 'all'
      ? images
      : images.filter((img) => img.category === filteredCategory);

  // Reset form when modal opens/closes
  const openCreateModal = () => {
    setEditingImage(null);
    setOriginalImageId(null);
    setUploadedImageId(null);
    setFormData({
      imageId: '',
      imageUrl: null,
      title: '',
      alt: '',
      category: 'flight',
      featured: false,
      sortOrder: images.length,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (galleryImage: GalleryImage) => {
    setEditingImage(galleryImage);
    setOriginalImageId(galleryImage.imageId);
    setUploadedImageId(null);
    setFormData({
      imageId: galleryImage.imageId,
      imageUrl: getImageUrl(galleryImage.image.filename),
      title: galleryImage.title || '',
      alt: galleryImage.alt,
      category: galleryImage.category,
      featured: galleryImage.featured,
      sortOrder: galleryImage.sortOrder,
    });
    setIsModalOpen(true);
  };

  const closeModal = async () => {
    // Cleanup orphaned image if a new image was uploaded but not saved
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
    setEditingImage(null);
    setUploadedImageId(null);
    setOriginalImageId(null);
    setFormData({
      imageId: '',
      imageUrl: null,
      title: '',
      alt: '',
      category: 'flight',
      featured: false,
      sortOrder: 0,
    });
  };

  // Handle image picker change
  const handleImageChange = (imageId: string | null, imageUrl: string | null) => {
    // Track newly uploaded images for potential cleanup
    if (imageId && imageId !== originalImageId) {
      setUploadedImageId(imageId);
    }
    setFormData((prev) => ({
      ...prev,
      imageId: imageId || '',
      imageUrl: imageUrl,
    }));
  };

  // Handle visibility toggle
  const handleToggleVisibility = async (galleryImage: GalleryImage) => {
    setTogglingVisibilityId(galleryImage.id);
    try {
      const response = await fetch(`/api/admin/gallery/${galleryImage.id}/visibility`, {
        method: 'PATCH',
      });

      if (!response.ok) {
        throw new Error('Failed to toggle visibility');
      }

      const updated = await response.json();
      setImages((prev) =>
        prev.map((img) => (img.id === updated.id ? updated : img))
      );
      showToast('success', updated.visible ? 'Image is now visible' : 'Image is now hidden');
    } catch {
      showToast('error', 'Failed to toggle visibility');
    } finally {
      setTogglingVisibilityId(null);
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.imageId) {
      showToast('error', 'Please select an image');
      return;
    }

    if (!formData.alt.trim()) {
      showToast('error', 'Alt text is required');
      return;
    }

    if (!formData.category) {
      showToast('error', 'Category is required');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        imageId: formData.imageId,
        title: formData.title.trim() || undefined,
        alt: formData.alt.trim(),
        category: formData.category,
        featured: formData.featured,
        sortOrder: formData.sortOrder,
      };

      if (editingImage) {
        // Update existing gallery image
        const response = await fetch(`/api/admin/gallery/${editingImage.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to update gallery image');
        }

        const updatedGalleryImage = await response.json();
        setImages((prev) =>
          prev.map((img) => (img.id === updatedGalleryImage.id ? updatedGalleryImage : img))
        );
        showToast('success', 'Gallery image updated successfully');
      } else {
        // Create new gallery image
        const response = await fetch('/api/admin/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to create gallery image');
        }

        const newGalleryImage = await response.json();
        setImages((prev) => [...prev, newGalleryImage]);
        showToast('success', 'Gallery image created successfully');
      }

      // Clear uploadedImageId before closing so it doesn't get cleaned up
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
    if (!deleteImage) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/admin/gallery/${deleteImage.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete gallery image');
      }

      setImages((prev) => prev.filter((img) => img.id !== deleteImage.id));
      showToast('success', 'Gallery image deleted successfully');
      setDeleteImage(null);
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get category label
  const getCategoryLabel = (value: string) => {
    const category = CATEGORIES.find((c) => c.value === value);
    return category?.label || value;
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-heading font-bold text-earth-900">Gallery Management</h1>
        <Button onClick={openCreateModal}>Add Image</Button>
      </div>

      {/* Category Filter Tabs */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilteredCategory(tab.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filteredCategory === tab.value
                  ? 'bg-sunrise-600 text-white'
                  : 'bg-earth-100 text-earth-700 hover:bg-earth-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Gallery Grid */}
      <Card padding="md">
        {filteredImages.length === 0 ? (
          <div className="text-center py-12">
            <svg
              className="mx-auto h-12 w-12 text-earth-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <h3 className="mt-4 text-lg font-medium text-earth-900">No images found</h3>
            <p className="mt-2 text-sm text-earth-600">
              {filteredCategory === 'all'
                ? 'Get started by adding your first gallery image.'
                : `No images in the ${getCategoryLabel(filteredCategory)} category.`}
            </p>
            {filteredCategory === 'all' && (
              <Button onClick={openCreateModal} className="mt-4">
                Add Image
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredImages.map((galleryImage) => (
              <div
                key={galleryImage.id}
                className={`group relative aspect-square rounded-lg overflow-hidden bg-earth-100 border border-earth-200 ${
                  !galleryImage.visible ? 'opacity-50' : ''
                }`}
              >
                {/* Placeholder shown behind image (visible when image fails to load) */}
                <div className="absolute inset-0 flex items-center justify-center text-earth-400">
                  <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                {/* Image */}
                <Image
                  src={getImageUrl(galleryImage.image.filename) ?? '/images/placeholder.jpg'}
                  alt={galleryImage.alt}
                  fill
                  className={`object-cover transition-opacity duration-500 ${
                    loadedImages.has(galleryImage.id) ? 'opacity-100' : 'opacity-0'
                  }`}
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  unoptimized
                  onLoad={() => handleImageLoad(galleryImage.id)}
                />

                {/* Hidden Indicator Overlay */}
                {!galleryImage.visible && !togglingVisibilityId && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="bg-black/60 rounded-full p-3">
                      <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    </div>
                  </div>
                )}

                {/* Loading Spinner Overlay (when toggling visibility) */}
                {togglingVisibilityId === galleryImage.id && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 z-10">
                    <div className="bg-white rounded-full p-3">
                      <svg className="w-6 h-6 text-sunrise-600 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    </div>
                  </div>
                )}

                {/* Category Badge (top left) */}
                <div className="absolute top-2 left-2">
                  <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-black/60 text-white backdrop-blur-sm">
                    {getCategoryLabel(galleryImage.category)}
                  </span>
                </div>

                {/* Featured Star (top right) */}
                {galleryImage.featured && (
                  <div className="absolute top-2 right-2">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-yellow-400 text-yellow-900">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </span>
                  </div>
                )}

                {/* Title Overlay (bottom) */}
                {galleryImage.title && (
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 to-transparent">
                    <p className="text-white text-sm font-medium truncate">{galleryImage.title}</p>
                  </div>
                )}

                {/* Hover Actions */}
                <div className={`absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 ${
                  togglingVisibilityId === galleryImage.id ? 'pointer-events-none' : ''
                }`}>
                  <button
                    onClick={() => handleToggleVisibility(galleryImage)}
                    disabled={togglingVisibilityId !== null}
                    className={`p-2 rounded-full shadow-lg transition-colors ${
                      galleryImage.visible
                        ? 'bg-green-500 hover:bg-green-600'
                        : 'bg-earth-400 hover:bg-earth-500'
                    } ${togglingVisibilityId !== null ? 'opacity-50 cursor-not-allowed' : ''}`}
                    title={galleryImage.visible ? 'Hide from public gallery' : 'Show in public gallery'}
                  >
                    {galleryImage.visible ? (
                      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    )}
                  </button>
                  <button
                    onClick={() => openEditModal(galleryImage)}
                    className="p-2 bg-white rounded-full shadow-lg hover:bg-earth-50 transition-colors"
                    title="Edit"
                  >
                    <svg className="w-5 h-5 text-earth-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setDeleteImage(galleryImage)}
                    className="p-2 bg-white rounded-full shadow-lg hover:bg-red-50 transition-colors"
                    title="Delete"
                  >
                    <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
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
              {editingImage ? 'Edit Gallery Image' : 'Add Gallery Image'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Image Picker */}
              <ImagePicker
                label="Image"
                name="image"
                value={formData.imageUrl}
                onChange={handleImageChange}
                required
              />

              {/* Title */}
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="Optional image title"
                  disabled={isSubmitting}
                />
                <p className="mt-1 text-xs text-earth-500">
                  Displayed on the image overlay
                </p>
              </div>

              {/* Alt Text */}
              <div>
                <Label htmlFor="alt" required>
                  Alt Text
                </Label>
                <Input
                  id="alt"
                  type="text"
                  value={formData.alt}
                  onChange={(e) => setFormData((prev) => ({ ...prev, alt: e.target.value }))}
                  placeholder="Describe the image for accessibility"
                  disabled={isSubmitting}
                />
                <p className="mt-1 text-xs text-earth-500">
                  Required for accessibility
                </p>
              </div>

              {/* Category */}
              <div>
                <Label htmlFor="category" required>
                  Category
                </Label>
                <Select
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                  options={CATEGORIES}
                  disabled={isSubmitting}
                />
              </div>

              {/* Featured */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="featured"
                  checked={formData.featured}
                  onChange={(e) => setFormData((prev) => ({ ...prev, featured: e.target.checked }))}
                  className="w-4 h-4 text-sunrise-600 rounded border-earth-300 focus:ring-sunrise-500"
                  disabled={isSubmitting}
                />
                <Label htmlFor="featured" className="mb-0">
                  Featured Image
                </Label>
              </div>
              <p className="text-xs text-earth-500 -mt-2">
                Featured images are highlighted in the gallery
              </p>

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
                  {editingImage ? 'Update Image' : 'Add Image'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteImage}
        onClose={() => setDeleteImage(null)}
        onConfirm={handleDelete}
        title="Delete Gallery Image"
        message={
          deleteImage
            ? `Are you sure you want to delete ${deleteImage.title ? `"${deleteImage.title}"` : 'this image'}? This action cannot be undone.`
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
