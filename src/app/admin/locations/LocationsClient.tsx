'use client';

// ========================================
// Salt Lake Soaring - Locations Client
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
  useToast,
} from '@/components/admin';
import type { Column } from '@/components/admin';

// ========================================
// Types
// ========================================

type Location = {
  id: string;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

type FormData = {
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
};

// ========================================
// Component
// ========================================

interface LocationsClientProps {
  initialLocations: Location[];
}

export default function LocationsClient({ initialLocations }: LocationsClientProps) {
  const { showToast } = useToast();

  // State
  const [locations, setLocations] = useState<Location[]>(initialLocations);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [deleteLocation, setDeleteLocation] = useState<Location | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    description: '',
    sortOrder: 0,
    isActive: true,
  });

  // Reset form when modal opens/closes
  const openCreateModal = () => {
    setEditingLocation(null);
    setFormData({
      name: '',
      description: '',
      sortOrder: locations.length,
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (location: Location) => {
    setEditingLocation(location);
    setFormData({
      name: location.name,
      description: location.description,
      sortOrder: location.sortOrder,
      isActive: location.isActive,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingLocation(null);
    setFormData({
      name: '',
      description: '',
      sortOrder: 0,
      isActive: true,
    });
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

    setIsSubmitting(true);

    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        sortOrder: formData.sortOrder,
        isActive: formData.isActive,
      };

      if (editingLocation) {
        // Update existing location
        const response = await fetch(`/api/admin/locations/${editingLocation.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to update location');
        }

        const updatedLocation = await response.json();
        setLocations((prev) =>
          prev.map((l) => (l.id === updatedLocation.id ? updatedLocation : l))
        );
        showToast('success', 'Location updated successfully');
      } else {
        // Create new location
        const response = await fetch('/api/admin/locations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to create location');
        }

        const newLocation = await response.json();
        setLocations((prev) => [...prev, newLocation]);
        showToast('success', 'Location created successfully');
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
    if (!deleteLocation) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/admin/locations/${deleteLocation.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete location');
      }

      setLocations((prev) => prev.filter((l) => l.id !== deleteLocation.id));
      showToast('success', 'Location deleted successfully');
      setDeleteLocation(null);
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns
  const columns: Column<Location>[] = [
    {
      key: 'name',
      header: 'Name',
      sortable: true,
    },
    {
      key: 'description',
      header: 'Description',
      render: (location) => (
        <span className="text-earth-600 line-clamp-2">
          {location.description}
        </span>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      width: '100px',
      render: (location) =>
        location.isActive ? (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
            Active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-earth-100 text-earth-600 rounded-full text-xs font-medium">
            Inactive
          </span>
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
        <h1 className="text-3xl font-heading font-bold text-earth-900">Locations Management</h1>
        <Button onClick={openCreateModal}>Add Location</Button>
      </div>

      {/* Info Card */}
      <Card className="mb-6">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </div>
          <div>
            <h3 className="font-medium text-earth-900">Flight Locations</h3>
            <p className="text-sm text-earth-600 mt-1">
              Manage the locations where you offer hot air balloon flights. These appear on the
              home page and contact page. Only active locations are shown to visitors.
            </p>
          </div>
        </div>
      </Card>

      {/* Locations Table */}
      <Card padding="none">
        <div className="p-6 border-b border-earth-200">
          <h2 className="text-lg font-semibold text-earth-900">Flight Locations</h2>
          <p className="text-sm text-earth-600 mt-1">
            {locations.filter((l) => l.isActive).length} active location
            {locations.filter((l) => l.isActive).length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="p-6">
          <DataTable
            columns={columns}
            data={locations}
            keyField="id"
            onEdit={openEditModal}
            onDelete={(location) => setDeleteLocation(location)}
            emptyMessage="No locations found. Create one to get started."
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
              {editingLocation ? 'Edit Location' : 'Create Location'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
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
                  placeholder="e.g., Park City"
                  disabled={isSubmitting}
                />
                <p className="mt-1 text-xs text-earth-500">
                  The location name displayed to visitors
                </p>
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description" required>
                  Description
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Brief description of this flight location..."
                  rows={3}
                  disabled={isSubmitting}
                />
                <p className="mt-1 text-xs text-earth-500">
                  A short description of what makes this location special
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
                    setFormData((prev) => ({
                      ...prev,
                      sortOrder: parseInt(e.target.value) || 0,
                    }))
                  }
                  disabled={isSubmitting}
                />
                <p className="mt-1 text-xs text-earth-500">Lower numbers appear first</p>
              </div>

              {/* Active */}
              <div className="flex items-center gap-3">
                <input
                  id="isActive"
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, isActive: e.target.checked }))
                  }
                  disabled={isSubmitting}
                  className="w-4 h-4 text-sunrise-600 bg-white border-earth-300 rounded focus:ring-sunrise-500 focus:ring-2"
                />
                <Label htmlFor="isActive" className="mb-0">
                  Active (visible to visitors)
                </Label>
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
                  {editingLocation ? 'Update Location' : 'Create Location'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteLocation}
        onClose={() => setDeleteLocation(null)}
        onConfirm={handleDelete}
        title="Delete Location"
        message={
          deleteLocation
            ? `Are you sure you want to delete "${deleteLocation.name}"? This action cannot be undone.`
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
