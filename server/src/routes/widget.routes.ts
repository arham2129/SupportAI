import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { widgetMessageRateLimiter } from '../middleware/rateLimiter';
import * as chatbotService from '../services/chatbot.service';
import * as convService from '../services/conversation.service';
import { PLAN_LIMITS } from '../../../packages/shared/constants';
import { Plan } from '@prisma/client';

const router = Router();

const messageSchema = z.object({
  content: z.string().min(1).max(5000),
  visitorId: z.string().min(1).max(100),
});

const conversationSchema = z.object({
  visitorId: z.string().min(1).max(100),
  metadata: z.record(z.unknown()).optional(),
});

// Public: get widget config
router.get('/:widgetKey/config', async (req, res, next) => {
  try {
    const chatbot = await chatbotService.getChatbotByWidgetKey(req.params.widgetKey);
    res.json({
      data: {
        chatbotId: chatbot.id,
        name: chatbot.name,
        greetingMessage: chatbot.greetingMessage,
        primaryColor: chatbot.primaryColor,
        position: chatbot.position,
        avatarUrl: chatbot.avatarUrl,
        showBranding: chatbot.showBranding,
      },
    });
  } catch (err) { next(err); }
});

// Public: create conversation
router.post('/:widgetKey/conversations', validate(conversationSchema), async (req, res, next) => {
  try {
    const chatbot = await chatbotService.getChatbotByWidgetKey(req.params.widgetKey);
    const conv = await convService.createConversation(
      chatbot.workspaceId,
      req.body.visitorId,
      req.body.metadata
    );
    res.status(201).json({ data: { conversationId: conv.id } });
  } catch (err) { next(err); }
});

// Public: send user message and get AI response
router.post(
  '/:widgetKey/conversations/:convId/messages',
  widgetMessageRateLimiter,
  validate(messageSchema),
  async (req, res, next) => {
    try {
      const chatbot = await chatbotService.getChatbotByWidgetKey(req.params.widgetKey);

      // Check message limits
      const limits = PLAN_LIMITS[chatbot.workspace.plan as Plan];
      if (
        limits.messagesPerMonth !== null &&
        chatbot.workspace.messageCountThisMonth >= limits.messagesPerMonth
      ) {
        res.status(429).json({
          error: 'Message limit reached for this workspace',
          code: 'MESSAGE_LIMIT_REACHED',
        });
        return;
      }

      const result = await convService.handleWidgetMessage({
        workspaceId: chatbot.workspaceId,
        conversationId: req.params.convId,
        visitorId: req.body.visitorId,
        content: req.body.content,
        chatbot: {
          id: chatbot.id,
          persona: chatbot.persona,
          name: chatbot.name,
          maxTokensPerResponse: chatbot.maxTokensPerResponse,
          confidenceThreshold: chatbot.confidenceThreshold,
          enableEscalation: chatbot.enableEscalation,
          escalationMessage: chatbot.escalationMessage,
        },
        workspace: {
          plan: chatbot.workspace.plan,
          messageCountThisMonth: chatbot.workspace.messageCountThisMonth,
        },
      });

      res.json({ data: result });
    } catch (err) { next(err); }
  }
);

export default router;
