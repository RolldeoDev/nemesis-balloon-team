'use client';

// ========================================
// Salt Lake Soaring - Users Client
// ========================================

import { useState } from 'react';
import {
  Button,
  Card,
  DataTable,
  ConfirmDialog,
  Input,
  Label,
  Select,
  useToast,
} from '@/components/admin';
import type { Column } from '@/components/admin';

// ========================================
// Types
// ========================================

type User = {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
};

type FormData = {
  email: string;
  name: string;
  password: string;
  role: string;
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

function validatePasswordClient(password: string): { valid: boolean; error?: string } {
  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, error: 'Password must contain an uppercase letter' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, error: 'Password must contain a lowercase letter' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, error: 'Password must contain a number' };
  }
  return { valid: true };
}

// ========================================
// Component
// ========================================

interface UsersClientProps {
  initialUsers: User[];
  currentUserId: string;
}

export default function UsersClient({ initialUsers, currentUserId }: UsersClientProps) {
  const { showToast } = useToast();

  // State
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    email: '',
    name: '',
    password: '',
    role: 'editor',
  });
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Role options
  const roleOptions = [
    { value: 'editor', label: 'Editor' },
    { value: 'admin', label: 'Admin' },
  ];

  // Reset form when modal opens/closes
  const openCreateModal = () => {
    setEditingUser(null);
    setFormData({
      email: '',
      name: '',
      password: '',
      role: 'editor',
    });
    setPasswordError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setFormData({
      email: user.email,
      name: user.name,
      password: '',
      role: user.role,
    });
    setPasswordError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    setFormData({
      email: '',
      name: '',
      password: '',
      role: 'editor',
    });
    setPasswordError(null);
  };

  // Handle password input with validation feedback
  const handlePasswordChange = (value: string) => {
    setFormData((prev) => ({ ...prev, password: value }));
    if (value) {
      const validation = validatePasswordClient(value);
      setPasswordError(validation.valid ? null : validation.error || null);
    } else {
      setPasswordError(null);
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.email.trim()) {
      showToast('error', 'Email is required');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      showToast('error', 'Invalid email format');
      return;
    }

    if (!formData.name.trim()) {
      showToast('error', 'Name is required');
      return;
    }

    // Password validation (required for create, optional for edit)
    if (!editingUser && !formData.password) {
      showToast('error', 'Password is required');
      return;
    }

    if (formData.password) {
      const validation = validatePasswordClient(formData.password);
      if (!validation.valid) {
        showToast('error', validation.error || 'Invalid password');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const payload: Record<string, unknown> = {
        email: formData.email.trim(),
        name: formData.name.trim(),
        role: formData.role,
      };

      // Only include password if it's provided
      if (formData.password) {
        payload.password = formData.password;
      }

      if (editingUser) {
        // Update existing user
        const response = await fetch(`/api/admin/users/${editingUser.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to update user');
        }

        const updatedUser = await response.json();
        setUsers((prev) =>
          prev.map((u) => (u.id === updatedUser.id ? updatedUser : u))
        );
        showToast('success', 'User updated successfully');
      } else {
        // Create new user
        const response = await fetch('/api/admin/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to create user');
        }

        const newUser = await response.json();
        setUsers((prev) => [newUser, ...prev]);
        showToast('success', 'User created successfully');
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
    if (!deleteUser) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/admin/users/${deleteUser.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete user');
      }

      setUsers((prev) => prev.filter((u) => u.id !== deleteUser.id));
      showToast('success', 'User deleted successfully');
      setDeleteUser(null);
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Check if current user is editing themselves
  const isEditingSelf = editingUser?.id === currentUserId;

  // Table columns
  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'Name',
      sortable: true,
      render: (user) => (
        <div className="flex items-center gap-2">
          <span>{user.name}</span>
          {user.id === currentUserId && (
            <span className="text-xs bg-sunrise-100 text-sunrise-700 px-2 py-0.5 rounded">
              You
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      sortable: true,
    },
    {
      key: 'role',
      header: 'Role',
      render: (user) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            user.role === 'admin'
              ? 'bg-sunrise-100 text-sunrise-800'
              : 'bg-earth-100 text-earth-800'
          }`}
        >
          {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      render: (user) => (
        <span className="text-earth-600">{formatDate(user.createdAt)}</span>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-heading font-bold text-earth-900">User Management</h1>
        <Button onClick={openCreateModal}>Add User</Button>
      </div>

      {/* Users Table */}
      <Card padding="none">
        <div className="p-6 border-b border-earth-200">
          <h2 className="text-lg font-semibold text-earth-900">Admin Users</h2>
          <p className="text-sm text-earth-600 mt-1">
            Manage admin users and their access levels
          </p>
        </div>
        <div className="p-6">
          <DataTable
            columns={columns}
            data={users}
            keyField="id"
            onEdit={openEditModal}
            onDelete={(user) => {
              if (user.id === currentUserId) {
                showToast('error', 'You cannot delete your own account');
                return;
              }
              setDeleteUser(user);
            }}
            emptyMessage="No users found. Create one to get started."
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
              {editingUser ? 'Edit User' : 'Create User'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <Label htmlFor="email" required>
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="user@example.com"
                  disabled={isSubmitting}
                />
              </div>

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
                  placeholder="Full Name"
                  disabled={isSubmitting}
                />
              </div>

              {/* Password */}
              <div>
                <Label htmlFor="password" required={!editingUser}>
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => handlePasswordChange(e.target.value)}
                  placeholder={editingUser ? 'Leave blank to keep current' : 'Enter password'}
                  disabled={isSubmitting}
                  error={passwordError || undefined}
                />
                <p className="mt-1 text-xs text-earth-500">
                  {editingUser
                    ? 'Leave blank to keep current password'
                    : 'Min 8 characters, uppercase, lowercase, and number'}
                </p>
              </div>

              {/* Role */}
              <div>
                <Label htmlFor="role" required>
                  Role
                </Label>
                <Select
                  id="role"
                  value={formData.role}
                  onChange={(e) => setFormData((prev) => ({ ...prev, role: e.target.value }))}
                  options={roleOptions}
                  disabled={isSubmitting || isEditingSelf}
                />
                {isEditingSelf && (
                  <p className="mt-1 text-xs text-sunrise-600">
                    You cannot change your own role
                  </p>
                )}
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
                  {editingUser ? 'Update User' : 'Create User'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteUser}
        onClose={() => setDeleteUser(null)}
        onConfirm={handleDelete}
        title="Delete User"
        message={
          deleteUser
            ? `Are you sure you want to delete "${deleteUser.name}" (${deleteUser.email})? This action cannot be undone.`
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
