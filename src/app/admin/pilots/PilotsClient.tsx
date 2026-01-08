'use client';

// ========================================
// Salt Lake Soaring - Pilots Client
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

type PilotImage = {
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

type Pilot = {
  id: string;
  name: string;
  title: string;
  bio: string;
  credentials: string; // JSON string
  highlights: string; // JSON string
  imageId: string | null;
  image: PilotImage | null;
  featured: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
};

type PilotHighlight = {
  label: string;
  value: string;
};

type FormData = {
  name: string;
  title: string;
  bio: string;
  imageId: string | null;
  imageUrl: string | null;
  credentials: string[];
  highlights: PilotHighlight[];
  featured: boolean;
  sortOrder: number;
};

// ========================================
// Utility Functions
// ========================================

function parseCredentials(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function parseHighlights(json: string): PilotHighlight[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getPilotImageUrl(pilot: Pilot): string | null {
  if (pilot.image) {
    return getImageUrl(pilot.image.filename);
  }
  return null;
}

// ========================================
// Component
// ========================================

interface PilotsClientProps {
  initialPilots: Pilot[];
}

export default function PilotsClient({ initialPilots }: PilotsClientProps) {
  const { showToast } = useToast();

  // State
  const [pilots, setPilots] = useState<Pilot[]>(initialPilots);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPilot, setEditingPilot] = useState<Pilot | null>(null);
  const [deletePilot, setDeletePilot] = useState<Pilot | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedImageId, setUploadedImageId] = useState<string | null>(null);
  const [originalImageId, setOriginalImageId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    title: '',
    bio: '',
    imageId: null,
    imageUrl: null,
    credentials: [],
    highlights: [],
    featured: false,
    sortOrder: 0,
  });

  // Reset form when modal opens/closes
  const openCreateModal = () => {
    setEditingPilot(null);
    setOriginalImageId(null);
    setUploadedImageId(null);
    setFormData({
      name: '',
      title: '',
      bio: '',
      imageId: null,
      imageUrl: null,
      credentials: [''],
      highlights: [{ label: '', value: '' }],
      featured: false,
      sortOrder: pilots.length,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (pilot: Pilot) => {
    setEditingPilot(pilot);
    setOriginalImageId(pilot.imageId);
    setUploadedImageId(null);
    const credentials = parseCredentials(pilot.credentials);
    const highlights = parseHighlights(pilot.highlights);
    setFormData({
      name: pilot.name,
      title: pilot.title,
      bio: pilot.bio,
      imageId: pilot.imageId,
      imageUrl: getPilotImageUrl(pilot),
      credentials: credentials.length > 0 ? credentials : [''],
      highlights: highlights.length > 0 ? highlights : [{ label: '', value: '' }],
      featured: pilot.featured,
      sortOrder: pilot.sortOrder,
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
    setEditingPilot(null);
    setUploadedImageId(null);
    setOriginalImageId(null);
    setFormData({
      name: '',
      title: '',
      bio: '',
      imageId: null,
      imageUrl: null,
      credentials: [],
      highlights: [],
      featured: false,
      sortOrder: 0,
    });
  };

  // Credentials management
  const addCredential = () => {
    setFormData((prev) => ({
      ...prev,
      credentials: [...prev.credentials, ''],
    }));
  };

  const removeCredential = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      credentials: prev.credentials.filter((_, i) => i !== index),
    }));
  };

  const updateCredential = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      credentials: prev.credentials.map((cred, i) => (i === index ? value : cred)),
    }));
  };

  // Highlights management
  const addHighlight = () => {
    setFormData((prev) => ({
      ...prev,
      highlights: [...prev.highlights, { label: '', value: '' }],
    }));
  };

  const removeHighlight = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((_, i) => i !== index),
    }));
  };

  const updateHighlight = (index: number, field: 'label' | 'value', value: string) => {
    setFormData((prev) => ({
      ...prev,
      highlights: prev.highlights.map((h, i) =>
        i === index ? { ...h, [field]: value } : h
      ),
    }));
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      showToast('error', 'Name is required');
      return;
    }

    if (!formData.title.trim()) {
      showToast('error', 'Title is required');
      return;
    }

    if (!formData.bio.trim()) {
      showToast('error', 'Bio is required');
      return;
    }

    setIsSubmitting(true);

    try {
      // Filter out empty credentials and highlights
      const credentials = formData.credentials.filter((c) => c.trim() !== '');
      const highlights = formData.highlights.filter(
        (h) => h.label.trim() !== '' && h.value.trim() !== ''
      );

      const payload = {
        name: formData.name.trim(),
        title: formData.title.trim(),
        bio: formData.bio.trim(),
        imageId: formData.imageId,
        credentials,
        highlights,
        featured: formData.featured,
        sortOrder: formData.sortOrder,
      };

      if (editingPilot) {
        // Update existing pilot
        const response = await fetch(`/api/admin/pilots/${editingPilot.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to update pilot');
        }

        const updatedPilot = await response.json();
        setPilots((prev) =>
          prev.map((p) => (p.id === updatedPilot.id ? updatedPilot : p))
        );
        showToast('success', 'Pilot updated successfully');
      } else {
        // Create new pilot
        const response = await fetch('/api/admin/pilots', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to create pilot');
        }

        const newPilot = await response.json();
        setPilots((prev) => [...prev, newPilot]);
        showToast('success', 'Pilot created successfully');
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
    if (!deletePilot) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/admin/pilots/${deletePilot.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete pilot');
      }

      setPilots((prev) => prev.filter((p) => p.id !== deletePilot.id));
      showToast('success', 'Pilot deleted successfully');
      setDeletePilot(null);
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns
  const columns: Column<Pilot>[] = [
    {
      key: 'photo',
      header: 'Photo',
      width: '80px',
      render: (pilot) => {
        const imageUrl = getPilotImageUrl(pilot);
        return imageUrl ? (
          <div className="relative w-12 h-12 rounded-full overflow-hidden">
            <Image
              src={imageUrl}
              alt={pilot.name}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        ) : (
          <div className="w-12 h-12 rounded-full bg-earth-100 flex items-center justify-center">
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
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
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
      key: 'title',
      header: 'Title',
    },
    {
      key: 'featured',
      header: 'Featured',
      width: '100px',
      render: (pilot) =>
        pilot.featured ? (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-sunrise-100 text-sunrise-700 rounded-full text-xs font-medium">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            Featured
          </span>
        ) : null,
    },
    {
      key: 'credentials',
      header: 'Credentials',
      render: (pilot) => {
        const credentials = parseCredentials(pilot.credentials);
        return (
          <span className="text-earth-600">
            {credentials.length} credential{credentials.length !== 1 ? 's' : ''}
          </span>
        );
      },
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
        <h1 className="text-3xl font-heading font-bold text-earth-900">Pilots Management</h1>
        <Button onClick={openCreateModal}>Add Pilot</Button>
      </div>

      {/* Pilots Table */}
      <Card padding="none">
        <div className="p-6 border-b border-earth-200">
          <h2 className="text-lg font-semibold text-earth-900">Team Pilots</h2>
          <p className="text-sm text-earth-600 mt-1">
            Manage pilot profiles and information
          </p>
        </div>
        <div className="p-6">
          <DataTable
            columns={columns}
            data={pilots}
            keyField="id"
            onEdit={openEditModal}
            onDelete={(pilot) => setDeletePilot(pilot)}
            emptyMessage="No pilots found. Create one to get started."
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
              {editingPilot ? 'Edit Pilot' : 'Create Pilot'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Photo */}
              <ImagePicker
                label="Photo"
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
                  placeholder="e.g., John Smith"
                  disabled={isSubmitting}
                />
              </div>

              {/* Title */}
              <div>
                <Label htmlFor="title" required>
                  Title
                </Label>
                <Input
                  id="title"
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., Chief Pilot, Flight Instructor"
                  disabled={isSubmitting}
                />
              </div>

              {/* Bio */}
              <div>
                <Label htmlFor="bio" required>
                  Bio
                </Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
                  placeholder="Pilot biography..."
                  rows={4}
                  disabled={isSubmitting}
                />
              </div>

              {/* Credentials */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Credentials</Label>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={addCredential}
                    disabled={isSubmitting}
                  >
                    Add Credential
                  </Button>
                </div>
                <div className="space-y-2">
                  {formData.credentials.map((credential, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        type="text"
                        value={credential}
                        onChange={(e) => updateCredential(index, e.target.value)}
                        placeholder="e.g., FAA Certified Flight Instructor"
                        disabled={isSubmitting}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeCredential(index)}
                        disabled={isSubmitting || formData.credentials.length <= 1}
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
                  List certifications, licenses, and qualifications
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
                  {formData.highlights.map((highlight, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        type="text"
                        value={highlight.label}
                        onChange={(e) => updateHighlight(index, 'label', e.target.value)}
                        placeholder="Label (e.g., Flight Hours)"
                        disabled={isSubmitting}
                        className="flex-1"
                      />
                      <Input
                        type="text"
                        value={highlight.value}
                        onChange={(e) => updateHighlight(index, 'value', e.target.value)}
                        placeholder="Value (e.g., 5,000+)"
                        disabled={isSubmitting}
                        className="flex-1"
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
                  Key statistics like flight hours, years experience, etc.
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

              {/* Featured */}
              <div className="flex items-center gap-3">
                <input
                  id="featured"
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData((prev) => ({ ...prev, featured: e.target.checked }))}
                  disabled={isSubmitting}
                  className="w-4 h-4 text-sunrise-600 bg-white border-earth-300 rounded focus:ring-sunrise-500 focus:ring-2"
                />
                <Label htmlFor="featured" className="mb-0">
                  Featured Pilot (appears in large image on home page)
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
                  {editingPilot ? 'Update Pilot' : 'Create Pilot'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deletePilot}
        onClose={() => setDeletePilot(null)}
        onConfirm={handleDelete}
        title="Delete Pilot"
        message={
          deletePilot
            ? `Are you sure you want to delete "${deletePilot.name}"? This action cannot be undone.`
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
