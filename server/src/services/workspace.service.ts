import prisma from '../config/database';
import { createHttpError } from '../middleware/errorHandler';

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 50);
}

export async function createWorkspace(userId: string, name: string) {
  let slug = generateSlug(name);

  // Ensure slug uniqueness
  const existing = await prisma.workspace.findUnique({ where: { slug } });
  if (existing) {
    slug = `${slug}-${Date.now()}`;
  }

  const workspace = await prisma.workspace.create({
    data: {
      name,
      slug,
      members: {
        create: { userId, role: 'OWNER' },
      },
      chatbot: {
        create: {},
      },
    },
    include: {
      members: { include: { user: { select: { id: true, email: true, name: true, avatarUrl: true } } } },
      chatbot: true,
    },
  });

  return workspace;
}

export async function getUserWorkspaces(userId: string) {
  const memberships = await prisma.workspaceMember.findMany({
    where: { userId },
    include: {
      workspace: {
        include: { _count: { select: { documents: true, conversations: true } } },
      },
    },
    orderBy: { joinedAt: 'asc' },
  });

  return memberships.map((m) => ({ ...m.workspace, role: m.role }));
}

export async function getWorkspaceById(workspaceId: string) {
  const workspace = await prisma.workspace.findUnique({
    where: { id: workspaceId },
    include: {
      members: {
        include: { user: { select: { id: true, email: true, name: true, avatarUrl: true } } },
        orderBy: { joinedAt: 'asc' },
      },
      chatbot: true,
    },
  });

  if (!workspace) {
    throw createHttpError('Workspace not found', 404, 'NOT_FOUND');
  }

  return workspace;
}

export async function updateWorkspace(workspaceId: string, data: { name?: string }) {
  return prisma.workspace.update({
    where: { id: workspaceId },
    data,
  });
}

export async function inviteMember(workspaceId: string, email: string, role: 'ADMIN' | 'MEMBER') {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw createHttpError('User with this email not found. They must register first.', 404, 'USER_NOT_FOUND');
  }

  const existingMember = await prisma.workspaceMember.findUnique({
    where: { userId_workspaceId: { userId: user.id, workspaceId } },
  });

  if (existingMember) {
    throw createHttpError('User is already a member of this workspace', 409, 'ALREADY_MEMBER');
  }

  return prisma.workspaceMember.create({
    data: { userId: user.id, workspaceId, role },
    include: { user: { select: { id: true, email: true, name: true, avatarUrl: true } } },
  });
}

export async function removeMember(workspaceId: string, memberId: string, requesterId: string) {
  const member = await prisma.workspaceMember.findUnique({ where: { id: memberId } });
  if (!member || member.workspaceId !== workspaceId) {
    throw createHttpError('Member not found', 404, 'NOT_FOUND');
  }

  if (member.role === 'OWNER') {
    throw createHttpError('Cannot remove workspace owner', 403, 'FORBIDDEN');
  }

  if (member.userId === requesterId) {
    throw createHttpError('Cannot remove yourself', 400, 'BAD_REQUEST');
  }

  await prisma.workspaceMember.delete({ where: { id: memberId } });
}
