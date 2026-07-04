import { Router } from 'express';
import authRouter from './auth.routes';
import workspaceRouter from './workspace.routes';
import knowledgeBaseRouter from './knowledgeBase.routes';
import chatbotRouter from './chatbot.routes';
import conversationRouter from './conversation.routes';
import analyticsRouter from './analytics.routes';
import { billingRouter } from './billing.routes';
import widgetRouter from './widget.routes';

const router = Router();

router.use('/auth', authRouter);
router.use('/workspaces', workspaceRouter);
router.use('/workspaces', knowledgeBaseRouter);
router.use('/workspaces', chatbotRouter);
router.use('/workspaces', conversationRouter);
router.use('/workspaces', analyticsRouter);
router.use('/workspaces', billingRouter);
router.use('/widget', widgetRouter);

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
