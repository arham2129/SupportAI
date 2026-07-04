import bcrypt from 'bcryptjs';
import prisma from '../config/database';
import { generateToken } from '../middleware/auth';
import { createHttpError } from '../middleware/errorHandler';

export async function registerUser(data: { email: string; name: string; password: string }) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    throw createHttpError('Email already registered', 409, 'EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  const user = await prisma.user.create({
    data: {
      email: data.email,
      name: data.name,
      passwordHash,
    },
    select: { id: true, email: true, name: true, avatarUrl: true, createdAt: true, updatedAt: true },
  });

  const token = generateToken({ userId: user.id, email: user.email });
  return { user, token };
}

export async function loginUser(data: { email: string; password: string }) {
  const user = await prisma.user.findUnique({
    where: { email: data.email },
    select: {
      id: true, email: true, name: true, avatarUrl: true,
      passwordHash: true, createdAt: true, updatedAt: true
    },
  });

  if (!user || !user.passwordHash) {
    throw createHttpError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  const isValid = await bcrypt.compare(data.password, user.passwordHash);
  if (!isValid) {
    throw createHttpError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  const { passwordHash: _, ...safeUser } = user;
  const token = generateToken({ userId: user.id, email: user.email });
  return { user: safeUser, token };
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, email: true, name: true, avatarUrl: true, createdAt: true, updatedAt: true,
      memberships: {
        include: { workspace: true },
        orderBy: { joinedAt: 'asc' },
      },
    },
  });

  if (!user) {
    throw createHttpError('User not found', 404, 'NOT_FOUND');
  }

  return user;
}
