import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { tenantContext } from '../middleware/tenantContext';
import * as convService from '../services/conversation.service';

const router = Router();
router.use(authenticate, tenantContext);

const statusSchema = z.object({ status: z.enum(['ACTIVE', 'ESCALATED', 'RESOLVED', 'CLOSED']) });
const messageSchema = z.object({ content: z.string().min(1).max(5000) });
const querySchema = z.object({
  status: z.enum(['ALL', 'ACTIVE', 'ESCALATED', 'RESOLVED', 'CLOSED']).optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
}).optional();

router.get('/:id/conversations', validate(querySchema || z.object({}), 'query'), async (req, res, next) => {
  try {
    const result = await convService.getConversations(req.params.id, {
      status: req.query.status as string,
      cursor: req.query.cursor as string,
      limit: req.query.limit ? Number(req.query.limit) : 20,
    });
    res.json(result);
  } catch (err) { next(err); }
});

router.get('/:id/conversations/:convId', async (req, res, next) => {
  try {
    const conv = await convService.getConversationById(req.params.id, req.params.convId);
    res.json({ data: conv });
  } catch (err) { next(err); }
});

router.patch('/:id/conversations/:convId', validate(statusSchema), async (req, res, next) => {
  try {
    const conv = await convService.updateConversationStatus(
      req.params.id,
      req.params.convId,
      req.body.status
    );
    res.json({ data: conv });
  } catch (err) { next(err); }
});

router.post('/:id/conversations/:convId/messages', validate(messageSchema), async (req, res, next) => {
  try {
    const message = await convService.addAgentMessage(
      req.params.id,
      req.params.convId,
      req.body.content
    );
    res.status(201).json({ data: message });
  } catch (err) { next(err); }
});

export default router;
