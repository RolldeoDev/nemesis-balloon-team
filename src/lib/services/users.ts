// ========================================
// Salt Lake Soaring - Users Data Service
// ========================================

import { prisma } from '@/lib/db';

// ========================================
// Types
// ========================================

export type UserWithoutPassword = {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateUserData = {
  email: string;
  name: string;
  password: string; // Already hashed
  role: string;
};

export type UpdateUserData = {
  email?: string;
  name?: string;
  password?: string; // Already hashed if provided
  role?: string;
};

// ========================================
// User Operations
// ========================================

/**
 * Get all users (without password field)
 */
export async function getUsers(): Promise<UserWithoutPassword[]> {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  return users;
}

/**
 * Get a single user by ID (without password field)
 */
export async function getUser(id: string): Promise<UserWithoutPassword | null> {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return user;
}

/**
 * Get a user by email (for checking uniqueness)
 */
export async function getUserByEmail(email: string): Promise<{ id: string } | null> {
  return prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    select: { id: true },
  });
}

/**
 * Create a new user
 * Note: Password should already be hashed before calling this function
 */
export async function createUser(data: CreateUserData): Promise<UserWithoutPassword> {
  const user = await prisma.user.create({
    data: {
      email: data.email.toLowerCase(),
      name: data.name,
      password: data.password,
      role: data.role,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return user;
}

/**
 * Update an existing user
 * Note: If password is provided, it should already be hashed
 */
export async function updateUser(id: string, data: UpdateUserData): Promise<UserWithoutPassword> {
  const updateData: Record<string, unknown> = {};

  if (data.email !== undefined) {
    updateData.email = data.email.toLowerCase();
  }
  if (data.name !== undefined) {
    updateData.name = data.name;
  }
  if (data.password !== undefined) {
    updateData.password = data.password;
  }
  if (data.role !== undefined) {
    updateData.role = data.role;
  }

  const user = await prisma.user.update({
    where: { id },
    data: updateData,
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return user;
}

/**
 * Delete a user
 */
export async function deleteUser(id: string): Promise<void> {
  await prisma.user.delete({
    where: { id },
  });
}

/**
 * Count users with a specific role
 */
export async function countUsersByRole(role: string): Promise<number> {
  return prisma.user.count({
    where: { role },
  });
}
