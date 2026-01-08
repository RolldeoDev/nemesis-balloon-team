// ========================================
// Salt Lake Soaring - User API (Single Item)
// ========================================

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { hashPassword, validatePassword } from '@/lib/password';
import {
  getUser,
  getUserByEmail,
  updateUser,
  deleteUser,
  countUsersByRole,
  type UpdateUserData,
} from '@/lib/services/users';

const VALID_ROLES = ['admin', 'editor'];

type RouteParams = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/admin/users/[id]
 * Get a single user (admin only)
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const user = await getUser(id);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/users/[id]
 * Update an existing user (admin only)
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { email, name, password, role } = body;

    // Check if user exists
    const existingUser = await getUser(id);
    if (!existingUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Self-protection: Cannot change own role
    if (role !== undefined && id === session.user.id && role !== existingUser.role) {
      return NextResponse.json(
        { error: 'You cannot change your own role' },
        { status: 400 }
      );
    }

    // Protection: Cannot demote the last admin
    if (role !== undefined && role !== 'admin' && existingUser.role === 'admin') {
      const adminCount = await countUsersByRole('admin');
      if (adminCount <= 1) {
        return NextResponse.json(
          { error: 'Cannot demote the last admin user' },
          { status: 400 }
        );
      }
    }

    const data: UpdateUserData = {};

    // Validate and set email if provided
    if (email !== undefined) {
      if (typeof email !== 'string' || email.trim() === '') {
        return NextResponse.json(
          { error: 'Email cannot be empty' },
          { status: 400 }
        );
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        return NextResponse.json(
          { error: 'Invalid email format' },
          { status: 400 }
        );
      }
      // Check for duplicate email (excluding current user)
      const emailUser = await getUserByEmail(email.trim());
      if (emailUser && emailUser.id !== id) {
        return NextResponse.json(
          { error: 'A user with this email already exists' },
          { status: 400 }
        );
      }
      data.email = email.trim();
    }

    // Validate and set name if provided
    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim() === '') {
        return NextResponse.json(
          { error: 'Name cannot be empty' },
          { status: 400 }
        );
      }
      data.name = name.trim();
    }

    // Validate and set password if provided
    if (password !== undefined && password !== '') {
      if (typeof password !== 'string') {
        return NextResponse.json(
          { error: 'Invalid password format' },
          { status: 400 }
        );
      }
      const passwordValidation = validatePassword(password);
      if (!passwordValidation.valid) {
        return NextResponse.json(
          { error: passwordValidation.error },
          { status: 400 }
        );
      }
      data.password = await hashPassword(password);
    }

    // Validate and set role if provided
    if (role !== undefined) {
      if (typeof role !== 'string' || !VALID_ROLES.includes(role)) {
        return NextResponse.json(
          { error: 'Role must be either "admin" or "editor"' },
          { status: 400 }
        );
      }
      data.role = role;
    }

    const user = await updateUser(id, data);
    return NextResponse.json(user);
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/users/[id]
 * Delete a user (admin only, cannot delete self)
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Self-protection: Cannot delete self
    if (id === session.user.id) {
      return NextResponse.json(
        { error: 'You cannot delete your own account' },
        { status: 400 }
      );
    }

    // Check if user exists
    const existingUser = await getUser(id);
    if (!existingUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Protection: Cannot delete the last admin
    if (existingUser.role === 'admin') {
      const adminCount = await countUsersByRole('admin');
      if (adminCount <= 1) {
        return NextResponse.json(
          { error: 'Cannot delete the last admin user' },
          { status: 400 }
        );
      }
    }

    await deleteUser(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json(
      { error: 'Failed to delete user' },
      { status: 500 }
    );
  }
}
