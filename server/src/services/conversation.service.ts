import prisma from '../config/database';
import { createHttpError } from '../middleware/errorHandler';
import { runRAGQuery } from './rag.service';
import { PLAN_LIMITS } from '../../../packages/shared/constants';
import { Plan, type Prisma } from '@prisma/client';

export async function getConversations(
  workspaceId: string,
  options: { status?: string; cursor?: string; limit?: number; search?: string }
) {
  const limit = options.limit || 20;
  const where: Record<string, unknown> = { workspaceId };

  if (options.status && options.status !== 'ALL') {
    where.status = options.status;
  }

  const conversations = await prisma.conversation.findMany({
    where,
    include: {
      _count: { select: { messages: true } },
      messages: {
        orderBy: { createdAt: 'asc' },
        take: 1,
        select: { content: true, role: true, createdAt: true },
      },
    },
    orderBy: { updatedAt: 'desc' },
    take: limit + 1,
    ...(options.cursor ? { cursor: { id: options.cursor }, skip: 1 } : {}),
  });

  const hasMore = conversations.length > limit;
  const data = hasMore ? conversations.slice(0, -1) : conversations;

  return {
    data,
    nextCursor: hasMore ? data[data.length - 1].id : null,
  };
}

export async function getConversationById(workspaceId: string, conversationId: string) {
  const conv = await prisma.conversation.findFirst({
    where: { id: conversationId, workspaceId },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!conv) throw createHttpError('Conversation not found', 404, 'NOT_FOUND');
  return conv;
}

export async function updateConversationStatus(
  workspaceId: string,
  conversationId: string,
  status: 'ACTIVE' | 'ESCALATED' | 'RESOLVED' | 'CLOSED'
) {
  const conv = await prisma.conversation.findFirst({
    where: { id: conversationId, workspaceId },
  });
  if (!conv) throw createHttpError('Conversation not found', 404, 'NOT_FOUND');

  const data: Record<string, unknown> = { status };
  if (status === 'RESOLVED') data.resolvedAt = new Date();
  if (status === 'ESCALATED') data.escalatedAt = new Date();

  return prisma.conversation.update({
    where: { id: conversationId },
    data,
  });
}

export async function addAgentMessage(
  workspaceId: string,
  conversationId: string,
  content: string
) {
  const conv = await prisma.conversation.findFirst({
    where: { id: conversationId, workspaceId },
  });
  if (!conv) throw createHttpError('Conversation not found', 404, 'NOT_FOUND');

  return prisma.message.create({
    data: {
      conversationId,
      role: 'AGENT',
      content,
    },
  });
}

export async function createConversation(workspaceId: string, visitorId: string, metadata?: unknown) {
  return prisma.conversation.create({
    data: {
      workspaceId,
      visitorId,
      metadata: metadata as Prisma.InputJsonObject | undefined,
    },
  });
}

export async function handleWidgetMessage(params: {
  workspaceId: string;
  conversationId: string;
  visitorId: string;
  content: string;
  chatbot: {
    id: string;
    persona: string;
    name: string;
    maxTokensPerResponse: number;
    confidenceThreshold: number;
    enableEscalation: boolean;
    escalationMessage: string;
  };
  workspace: {
    plan: string;
    messageCountThisMonth: number;
  };
}) {
  const { workspaceId, conversationId, visitorId, content, chatbot, workspace } = params;

  // Check message limit
  const limits = PLAN_LIMITS[workspace.plan as Plan];
  if (limits.messagesPerMonth !== null && workspace.messageCountThisMonth >= limits.messagesPerMonth) {
    throw createHttpError('Message limit reached for your plan', 429, 'MESSAGE_LIMIT_REACHED');
  }

  // Save user message
  const userMessage = await prisma.message.create({
    data: { conversationId, role: 'USER', content },
  });

  // Update conversation timestamp
  await prisma.conversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  });

  // Get conversation history
  const previousMessages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: 'asc' },
    take: 20,
    select: { role: true, content: true },
  });

  const history = previousMessages
    .filter((m) => m.role === 'USER' || m.role === 'ASSISTANT')
    .map((m) => ({ role: m.role.toLowerCase() as 'user' | 'assistant', content: m.content }));

  // Run RAG pipeline
  const ragResult = await runRAGQuery({
    userMessage: content,
    workspaceId,
    conversationHistory: history,
    chatbot,
  });

  // Save assistant message
  const assistantMessage = await prisma.message.create({
    data: {
      conversationId,
      role: 'ASSISTANT',
      content: ragResult.content,
      confidenceScore: ragResult.confidenceScore,
      sourcesUsed: ragResult.sourcesUsed,
      tokensUsed: ragResult.tokensUsed,
      latencyMs: ragResult.latencyMs,
    },
  });

  // Handle escalation
  if (ragResult.shouldEscalate) {
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { status: 'ESCALATED', escalatedAt: new Date() },
    });
  }

  // Increment message count
  await prisma.workspace.update({
    where: { id: workspaceId },
    data: { messageCountThisMonth: { increment: 1 } },
  });

  return {
    userMessage,
    assistantMessage,
    confidenceScore: ragResult.confidenceScore,
    shouldEscalate: ragResult.shouldEscalate,
  };
}
