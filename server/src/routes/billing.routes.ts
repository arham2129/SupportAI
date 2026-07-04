import { Router } from 'express';
import express from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { tenantContext } from '../middleware/tenantContext';
import * as billingService from '../services/billing.service';

const router = Router();

// Stripe webhook — must use raw body parser
router.post(
  '/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  async (req, res, next) => {
    try {
      const signature = req.headers['stripe-signature'] as string;
      const result = await billingService.handleStripeWebhook(req.body as Buffer, signature);
      res.json(result);
    } catch (err) { next(err); }
  }
);

const billingRouter = Router();
billingRouter.use(authenticate, tenantContext);

const checkoutSchema = z.object({ priceId: z.string().min(1) });

billingRouter.post('/:id/billing/checkout', validate(checkoutSchema), async (req, res, next) => {
  try {
    const url = await billingService.createCheckoutSession(
      req.params.id,
      req.body.priceId,
      req.user!.userId
    );
    res.json({ data: { checkoutUrl: url } });
  } catch (err) { next(err); }
});

billingRouter.post('/:id/billing/portal', async (req, res, next) => {
  try {
    const url = await billingService.createPortalSession(req.params.id);
    res.json({ data: { portalUrl: url } });
  } catch (err) { next(err); }
});

billingRouter.get('/:id/billing/status', async (req, res, next) => {
  try {
    const status = await billingService.getBillingStatus(req.params.id);
    res.json({ data: status });
  } catch (err) { next(err); }
});

export { router as webhookRouter, billingRouter };
