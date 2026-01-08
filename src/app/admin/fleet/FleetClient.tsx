'use client';

// ========================================
// Salt Lake Soaring - Fleet Client
// ========================================

import { useState } from 'react';
import Image from 'next/image';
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

type FleetImage = {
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

type FleetItem = {
  id: string;
  name: string;
  nickname: string | null;
  description: string;
  manufacturer: string;
  model: string;
  year: number;
  volume: string;
  registration: string;
  capacity: number;
  features: string; // JSON string
  imageId: string | null;
  image: FleetImage | null;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
};

type FormData = {
  name: string;
  nickname: string;
  description: string;
  manufacturer: string;
  model: string;
  year: number;
  volume: string;
  registration: string;
  capacity: number;
  features: string[];
  imageId: string | null;
  imageUrl: string | null;
  sortOrder: number;
};

// ========================================
// Utility Functions
// ========================================

function parseFeatures(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getFleetImageUrl(item: FleetItem): string | null {
  if (item.image) {
    return getImageUrl(item.image.filename);
  }
  return null;
}

// ========================================
// Component
// ========================================

interface FleetClientProps {
  initialFleet: FleetItem[];
}

export default function FleetClient({ initialFleet }: FleetClientProps) {
  const { showToast } = useToast();

  // State
  const [fleet, setFleet] = useState<FleetItem[]>(initialFleet);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FleetItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<FleetItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedImageId, setUploadedImageId] = useState<string | null>(null);
  const [originalImageId, setOriginalImageId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    nickname: '',
    description: '',
    manufacturer: '',
    model: '',
    year: new Date().getFullYear(),
    volume: '',
    registration: '',
    capacity: 3,
    features: [],
    imageId: null,
    imageUrl: null,
    sortOrder: 0,
  });

  // Reset form when modal opens/closes
  const openCreateModal = () => {
    setEditingItem(null);
    setOriginalImageId(null);
    setUploadedImageId(null);
    setFormData({
      name: '',
      nickname: '',
      description: '',
      manufacturer: '',
      model: '',
      year: new Date().getFullYear(),
      volume: '',
      registration: '',
      capacity: 3,
      features: [''],
      imageId: null,
      imageUrl: null,
      sortOrder: fleet.length,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: FleetItem) => {
    setEditingItem(item);
    setOriginalImageId(item.imageId);
    setUploadedImageId(null);
    const features = parseFeatures(item.features);
    setFormData({
      name: item.name,
      nickname: item.nickname || '',
      description: item.description,
      manufacturer: item.manufacturer,
      model: item.model,
      year: item.year,
      volume: item.volume,
      registration: item.registration,
      capacity: item.capacity,
      features: features.length > 0 ? features : [''],
      imageId: item.imageId,
      imageUrl: getFleetImageUrl(item),
      sortOrder: item.sortOrder,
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
    setEditingItem(null);
    setUploadedImageId(null);
    setOriginalImageId(null);
    setFormData({
      name: '',
      nickname: '',
      description: '',
      manufacturer: '',
      model: '',
      year: new Date().getFullYear(),
      volume: '',
      registration: '',
      capacity: 3,
      features: [],
      imageId: null,
      imageUrl: null,
      sortOrder: 0,
    });
  };

  // Features management
  const addFeature = () => {
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, ''],
    }));
  };

  const removeFeature = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const updateFeature = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.map((feat, i) => (i === index ? value : feat)),
    }));
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      showToast('error', 'Name is required');
      return;
    }

    if (!formData.description.trim()) {
      showToast('error', 'Description is required');
      return;
    }

    if (!formData.manufacturer.trim()) {
      showToast('error', 'Manufacturer is required');
      return;
    }

    if (!formData.model.trim()) {
      showToast('error', 'Model is required');
      return;
    }

    if (!formData.volume.trim()) {
      showToast('error', 'Volume is required');
      return;
    }

    if (!formData.registration.trim()) {
      showToast('error', 'Registration is required');
      return;
    }

    setIsSubmitting(true);

    try {
      // Filter out empty features
      const features = formData.features.filter((f) => f.trim() !== '');

      const payload = {
        name: formData.name.trim(),
        nickname: formData.nickname.trim() || null,
        description: formData.description.trim(),
        manufacturer: formData.manufacturer.trim(),
        model: formData.model.trim(),
        year: formData.year,
        volume: formData.volume.trim(),
        registration: formData.registration.trim(),
        capacity: formData.capacity,
        features,
        imageId: formData.imageId,
        sortOrder: formData.sortOrder,
      };

      if (editingItem) {
        // Update existing fleet item
        const response = await fetch(`/api/admin/fleet/${editingItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to update balloon');
        }

        const updatedItem = await response.json();
        setFleet((prev) =>
          prev.map((f) => (f.id === updatedItem.id ? updatedItem : f))
        );
        showToast('success', 'Balloon updated successfully');
      } else {
        // Create new fleet item
        const response = await fetch('/api/admin/fleet', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to create balloon');
        }

        const newItem = await response.json();
        setFleet((prev) => [...prev, newItem]);
        showToast('success', 'Balloon created successfully');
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
    if (!deleteItem) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/admin/fleet/${deleteItem.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete balloon');
      }

      setFleet((prev) => prev.filter((f) => f.id !== deleteItem.id));
      showToast('success', 'Balloon deleted successfully');
      setDeleteItem(null);
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns
  const columns: Column<FleetItem>[] = [
    {
      key: 'photo',
      header: 'Photo',
      width: '80px',
      render: (item) => {
        const imageUrl = getFleetImageUrl(item);
        return imageUrl ? (
          <div className="relative w-12 h-12 rounded-lg overflow-hidden">
            <Image
              src={imageUrl}
              alt={item.name}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        ) : (
          <div className="w-12 h-12 rounded-lg bg-earth-100 flex items-center justify-center">
            <svg
              className="w-6 h-6 text-earth-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        );
      },
    },
    {
      key: 'name',
      header: 'Name',
      sortable: true,
    },
    {
      key: 'nickname',
      header: 'Nickname',
      render: (item) => item.nickname || '-',
    },
    {
      key: 'manufacturerModel',
      header: 'Make/Model',
      render: (item) => `${item.manufacturer} ${item.model}`,
    },
    {
      key: 'year',
      header: 'Year',
      width: '80px',
    },
    {
      key: 'capacity',
      header: 'Capacity',
      render: (item) => `${item.capacity} passenger${item.capacity !== 1 ? 's' : ''}`,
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
        <h1 className="text-3xl font-heading font-bold text-earth-900">Fleet Management</h1>
        <Button onClick={openCreateModal}>Add Balloon</Button>
      </div>

      {/* Fleet Table */}
      <Card padding="none">
        <div className="p-6 border-b border-earth-200">
          <h2 className="text-lg font-semibold text-earth-900">Balloon Fleet</h2>
          <p className="text-sm text-earth-600 mt-1">
            Manage your fleet of hot air balloons
          </p>
        </div>
        <div className="p-6">
          <DataTable
            columns={columns}
            data={fleet}
            keyField="id"
            onEdit={openEditModal}
            onDelete={(item) => setDeleteItem(item)}
            emptyMessage="No balloons found. Add one to get started."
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
              {editingItem ? 'Edit Balloon' : 'Add Balloon'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Photo */}
              <ImagePicker
                label="Balloon Photo"
                name="photo"
                value={formData.imageUrl}
                onChange={(imageId, imageUrl) => {
                  // Track newly uploaded images for potential cleanup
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
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Sunrise Explorer"
                  disabled={isSubmitting}
                />
              </div>

              {/* Nickname */}
              <div>
                <Label htmlFor="nickname">Nickname</Label>
                <Input
                  id="nickname"
                  type="text"
                  value={formData.nickname}
                  onChange={(e) => setFormData((prev) => ({ ...prev, nickname: e.target.value }))}
                  placeholder="e.g., Big Blue"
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
                  placeholder="Describe this balloon..."
                  rows={4}
                  disabled={isSubmitting}
                />
              </div>

              {/* Specs Section */}
              <div className="border-t border-earth-200 pt-6">
                <h3 className="text-lg font-semibold text-earth-900 mb-4">Specifications</h3>

                <div className="grid grid-cols-2 gap-4">
                  {/* Manufacturer */}
                  <div>
                    <Label htmlFor="manufacturer" required>
                      Manufacturer
                    </Label>
                    <Input
                      id="manufacturer"
                      type="text"
                      value={formData.manufacturer}
                      onChange={(e) => setFormData((prev) => ({ ...prev, manufacturer: e.target.value }))}
                      placeholder="e.g., Kubicek"
                      disabled={isSubmitting}
                    />
                  </div>

                  {/* Model */}
                  <div>
                    <Label htmlFor="model" required>
                      Model
                    </Label>
                    <Input
                      id="model"
                      type="text"
                      value={formData.model}
                      onChange={(e) => setFormData((prev) => ({ ...prev, model: e.target.value }))}
                      placeholder="e.g., BB26ED"
                      disabled={isSubmitting}
                    />
                  </div>

                  {/* Year */}
                  <div>
                    <Label htmlFor="year" required>
                      Year
                    </Label>
                    <Input
                      id="year"
                      type="number"
                      value={formData.year}
                      onChange={(e) => setFormData((prev) => ({ ...prev, year: parseInt(e.target.value) || 0 }))}
                      placeholder="e.g., 2020"
                      disabled={isSubmitting}
                    />
                  </div>

                  {/* Volume */}
                  <div>
                    <Label htmlFor="volume" required>
                      Volume
                    </Label>
                    <Input
                      id="volume"
                      type="text"
                      value={formData.volume}
                      onChange={(e) => setFormData((prev) => ({ ...prev, volume: e.target.value }))}
                      placeholder="e.g., 90,000 Cu ft"
                      disabled={isSubmitting}
                    />
                  </div>

                  {/* Registration */}
                  <div>
                    <Label htmlFor="registration" required>
                      Registration
                    </Label>
                    <Input
                      id="registration"
                      type="text"
                      value={formData.registration}
                      onChange={(e) => setFormData((prev) => ({ ...prev, registration: e.target.value }))}
                      placeholder="e.g., N-708DM"
                      disabled={isSubmitting}
                    />
                  </div>

                  {/* Capacity */}
                  <div>
                    <Label htmlFor="capacity" required>
                      Passenger Capacity
                    </Label>
                    <Input
                      id="capacity"
                      type="number"
                      value={formData.capacity}
                      onChange={(e) => setFormData((prev) => ({ ...prev, capacity: parseInt(e.target.value) || 0 }))}
                      placeholder="e.g., 3"
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </div>

              {/* Features Section */}
              <div className="border-t border-earth-200 pt-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-earth-900">Features</h3>
                    <p className="text-sm text-earth-500">Special features and highlights of this balloon</p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={addFeature}
                    disabled={isSubmitting}
                  >
                    Add Feature
                  </Button>
                </div>
                <div className="space-y-2">
                  {formData.features.map((feature, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        type="text"
                        value={feature}
                        onChange={(e) => updateFeature(index, e.target.value)}
                        placeholder="e.g., Panoramic viewing basket"
                        disabled={isSubmitting}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFeature(index)}
                        disabled={isSubmitting || formData.features.length <= 1}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sort Order */}
              <div className="border-t border-earth-200 pt-6">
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
                  {editingItem ? 'Update Balloon' : 'Add Balloon'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteItem}
        onClose={() => setDeleteItem(null)}
        onConfirm={handleDelete}
        title="Delete Balloon"
        message={
          deleteItem
            ? `Are you sure you want to delete "${deleteItem.name}"? This action cannot be undone.`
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
