import { stripe, isStripeConfigured } from '../config/stripe';
import prisma from '../config/database';
import { createHttpError } from '../middleware/errorHandler';
import { PLAN_LIMITS } from '../../../packages/shared/constants';
import { env } from '../config/env';
import { Plan } from '@prisma/client';

function mapPriceIdToPlan(priceId: string): Plan {
  if (priceId === env.STRIPE_PRICE_PRO) return 'PRO';
  if (priceId === env.STRIPE_PRICE_ENTERPRISE) return 'ENTERPRISE';
  return 'FREE';
}

export async function createCheckoutSession(workspaceId: string, priceId: string, userId: string) {
  if (!isStripeConfigured()) {
    throw createHttpError('Billing is not configured', 503, 'SERVICE_UNAVAILABLE');
  }

  const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } });
  if (!workspace) throw createHttpError('Workspace not found', 404, 'NOT_FOUND');

  let customerId = workspace.stripeCustomerId;

  if (!customerId) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const customer = await stripe.customers.create({
      email: user?.email,
      name: workspace.name,
      metadata: { workspaceId },
    });
    customerId = customer.id;
    await prisma.workspace.update({
      where: { id: workspaceId },
      data: { stripeCustomerId: customerId },
    });
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${env.FRONTEND_URL}/settings/billing?success=true`,
    cancel_url: `${env.FRONTEND_URL}/settings/billing?canceled=true`,
    metadata: { workspaceId },
  });

  return session.url;
}

export async function createPortalSession(workspaceId: string) {
  if (!isStripeConfigured()) {
    throw createHttpError('Billing is not configured', 503, 'SERVICE_UNAVAILABLE');
  }

  const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } });
  if (!workspace?.stripeCustomerId) {
    throw createHttpError('No billing account found', 404, 'NOT_FOUND');
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: workspace.stripeCustomerId,
    return_url: `${env.FRONTEND_URL}/settings/billing`,
  });

  return session.url;
}

export async function getBillingStatus(workspaceId: string) {
  const workspace = await prisma.workspace.findUnique({
    where: { id: workspaceId },
    select: {
      plan: true,
      messageCountThisMonth: true,
      documentCountTotal: true,
      stripeCurrentPeriodEnd: true,
    },
  });

  if (!workspace) throw createHttpError('Workspace not found', 404, 'NOT_FOUND');

  const limits = PLAN_LIMITS[workspace.plan as Plan];

  return {
    plan: workspace.plan,
    usage: {
      messagesThisMonth: workspace.messageCountThisMonth,
      documentsTotal: workspace.documentCountTotal,
    },
    limits,
    stripeCurrentPeriodEnd: workspace.stripeCurrentPeriodEnd?.toISOString() ?? null,
  };
}

export async function handleStripeWebhook(rawBody: Buffer, signature: string) {
  let event;

  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    throw createHttpError(`Webhook signature verification failed`, 400, 'INVALID_SIGNATURE');
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as import('stripe').Stripe.Checkout.Session;
      const workspaceId = session.metadata?.workspaceId;
      if (!workspaceId) break;

      const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
      const priceId = subscription.items.data[0].price.id;
      const plan = mapPriceIdToPlan(priceId);

      await prisma.workspace.update({
        where: { id: workspaceId },
        data: {
          plan,
          stripeSubscriptionId: subscription.id,
          stripeCustomerId: session.customer as string,
          stripePriceId: priceId,
          stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
        },
      });
      break;
    }

    case 'invoice.payment_succeeded': {
      const invoice = event.data.object as import('stripe').Stripe.Invoice;
      const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string);
      const workspaceId = subscription.metadata?.workspaceId;
      if (!workspaceId) break;

      await prisma.workspace.update({
        where: { stripeSubscriptionId: subscription.id },
        data: {
          messageCountThisMonth: 0,
          stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
        },
      });
      break;
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object as import('stripe').Stripe.Subscription;
      const priceId = subscription.items.data[0].price.id;
      const plan = mapPriceIdToPlan(priceId);

      await prisma.workspace.updateMany({
        where: { stripeSubscriptionId: subscription.id },
        data: {
          plan,
          stripePriceId: priceId,
          stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
        },
      });
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as import('stripe').Stripe.Subscription;
      await prisma.workspace.updateMany({
        where: { stripeSubscriptionId: subscription.id },
        data: {
          plan: 'FREE',
          stripeSubscriptionId: null,
          stripePriceId: null,
          stripeCurrentPeriodEnd: null,
        },
      });
      break;
    }
  }

  return { received: true };
}
