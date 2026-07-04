import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { tenantContext } from '../middleware/tenantContext';
import * as analyticsService from '../services/analytics.service';

const router = Router();
router.use(authenticate, tenantContext);

router.get('/:id/analytics', async (req, res, next) => {
  try {
    const to = req.query.to ? new Date(req.query.to as string) : new Date();
    const from = req.query.from
      ? new Date(req.query.from as string)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const result = await analyticsService.getAnalytics(req.params.id, from, to);
    res.json({ data: result });
  } catch (err) { next(err); }
});

router.get('/:id/analytics/top-questions', async (req, res, next) => {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 10;
    const questions = await analyticsService.getTopQuestions(req.params.id, limit);
    res.json({ data: { questions } });
  } catch (err) { next(err); }
});

router.get('/:id/analytics/unanswered', async (req, res, next) => {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 10;
    const questions = await analyticsService.getUnansweredQuestions(req.params.id, limit);
    res.json({ data: { questions } });
  } catch (err) { next(err); }
});

export default router;
