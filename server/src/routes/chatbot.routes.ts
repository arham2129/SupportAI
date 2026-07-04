import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { tenantContext } from '../middleware/tenantContext';
import * as chatbotService from '../services/chatbot.service';

const router = Router();
router.use(authenticate, tenantContext);

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  greetingMessage: z.string().min(1).max(500).optional(),
  persona: z.string().min(10).max(2000).optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  position: z.enum(['BOTTOM_RIGHT', 'BOTTOM_LEFT']).optional(),
  avatarUrl: z.string().url().nullable().optional(),
  showBranding: z.boolean().optional(),
  confidenceThreshold: z.number().min(0).max(1).optional(),
  maxTokensPerResponse: z.number().int().min(100).max(2000).optional(),
  enableEscalation: z.boolean().optional(),
  escalationMessage: z.string().min(1).max(500).optional(),
});

router.get('/:id/chatbot', async (req, res, next) => {
  try {
    const chatbot = await chatbotService.getChatbot(req.params.id);
    res.json({ data: chatbot });
  } catch (err) { next(err); }
});

router.patch('/:id/chatbot', validate(updateSchema), async (req, res, next) => {
  try {
    const chatbot = await chatbotService.updateChatbot(req.params.id, req.body);
    res.json({ data: chatbot });
  } catch (err) { next(err); }
});

router.post('/:id/chatbot/reset-key', async (req, res, next) => {
  try {
    const result = await chatbotService.resetWidgetKey(req.params.id);
    res.json({ data: result });
  } catch (err) { next(err); }
});

export default router;
