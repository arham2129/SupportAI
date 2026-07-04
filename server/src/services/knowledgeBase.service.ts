import prisma from '../config/database';
import { createHttpError } from '../middleware/errorHandler';
import { PLAN_LIMITS } from '../../../packages/shared/constants';
import { Plan } from '@prisma/client';

export async function getDocuments(workspaceId: string) {
  return prisma.document.findMany({
    where: { workspaceId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true, workspaceId: true, title: true, sourceType: true,
      sourceUrl: true, s3Key: true, status: true, errorMessage: true,
      charCount: true, chunkCount: true, createdAt: true, updatedAt: true,
    },
  });
}

export async function getDocumentById(workspaceId: string, documentId: string) {
  const doc = await prisma.document.findFirst({
    where: { id: documentId, workspaceId },
    include: {
      chunks: {
        select: { id: true, chunkIndex: true, content: true, tokenCount: true },
        orderBy: { chunkIndex: 'asc' },
      },
    },
  });

  if (!doc) throw createHttpError('Document not found', 404, 'NOT_FOUND');
  return doc;
}

export async function createDocument(
  workspaceId: string,
  data: { title: string; sourceType: 'PDF' | 'URL' | 'TEXT'; sourceUrl?: string; s3Key?: string; rawText?: string }
) {
  // Check document limit
  const workspace = await prisma.workspace.findUnique({
    where: { id: workspaceId },
    select: { plan: true, documentCountTotal: true },
  });

  if (!workspace) throw createHttpError('Workspace not found', 404, 'NOT_FOUND');

  const limits = PLAN_LIMITS[workspace.plan as Plan];
  if (limits.documentsTotal !== null && workspace.documentCountTotal >= limits.documentsTotal) {
    throw createHttpError(
      `Document limit reached for your ${workspace.plan} plan`,
      429,
      'DOCUMENT_LIMIT_REACHED'
    );
  }

  const document = await prisma.document.create({
    data: { workspaceId, ...data },
  });

  // Increment workspace document count
  await prisma.workspace.update({
    where: { id: workspaceId },
    data: { documentCountTotal: { increment: 1 } },
  });

  return document;
}

export async function deleteDocument(workspaceId: string, documentId: string) {
  const doc = await prisma.document.findFirst({ where: { id: documentId, workspaceId } });
  if (!doc) throw createHttpError('Document not found', 404, 'NOT_FOUND');

  await prisma.document.delete({ where: { id: documentId } });

  // Decrement workspace document count
  await prisma.workspace.update({
    where: { id: workspaceId },
    data: { documentCountTotal: { decrement: 1 } },
  });
}

export async function updateDocumentStatus(
  documentId: string,
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED',
  data?: { errorMessage?: string; chunkCount?: number; charCount?: number }
) {
  return prisma.document.update({
    where: { id: documentId },
    data: { status, ...data },
  });
}
