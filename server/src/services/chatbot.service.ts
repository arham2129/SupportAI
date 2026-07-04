import prisma from '../config/database';
import { createHttpError } from '../middleware/errorHandler';

export async function getChatbot(workspaceId: string) {
  const chatbot = await prisma.chatbot.findUnique({ where: { workspaceId } });
  if (!chatbot) throw createHttpError('Chatbot not found', 404, 'NOT_FOUND');
  return chatbot;
}

export async function updateChatbot(
  workspaceId: string,
  data: Partial<{
    name: string;
    greetingMessage: string;
    persona: string;
    primaryColor: string;
    position: 'BOTTOM_RIGHT' | 'BOTTOM_LEFT';
    avatarUrl: string | null;
    showBranding: boolean;
    confidenceThreshold: number;
    maxTokensPerResponse: number;
    enableEscalation: boolean;
    escalationMessage: string;
  }>
) {
  return prisma.chatbot.upsert({
    where: { workspaceId },
    update: data,
    create: { workspaceId, ...data },
  });
}

export async function resetWidgetKey(workspaceId: string) {
  const { createId } = await import('@paralleldrive/cuid2');
  const widgetKey = createId();
  const chatbot = await prisma.chatbot.update({
    where: { workspaceId },
    data: { widgetKey },
    select: { widgetKey: true },
  });
  return chatbot;
}

export async function getChatbotByWidgetKey(widgetKey: string) {
  const chatbot = await prisma.chatbot.findUnique({
    where: { widgetKey },
    include: { workspace: { select: { id: true, plan: true, messageCountThisMonth: true } } },
  });
  if (!chatbot) throw createHttpError('Widget not found', 404, 'NOT_FOUND');
  return chatbot;
}
