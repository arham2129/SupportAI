'use client';

import { useEffect, useState } from 'react';
import {
  CreditCard,
  Zap,
  ArrowRight,
  Check,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { toast } from '@/components/shared/Toast';
import { useAuthStore } from '@/stores/useAuthStore';
import apiClient from '@/lib/api-client';
import { cn } from '@/lib/utils';

interface BillingStatus {
  plan: string;
  status: string;
  currentPeriodEnd?: string;
  limits: { documents: number; conversations: number; teamMembers: number };
  usage: { documents: number; conversations: number; teamMembers: number };
}

const PLANS = [
  {
    id: 'FREE',
    name: 'Free',
    price: 0,
    period: '',
    features: [
      '25 documents',
      '500 conversations/mo',
      '2 team members',
      'Basic analytics',
      'Email support',
    ],
    cta: 'Current Plan',
    highlight: false,
  },
  {
    id: 'STARTER',
    name: 'Starter',
    price: 49,
    period: '/mo',
    features: [
      '100 documents',
      '5,000 conversations/mo',
      '5 team members',
      'Advanced analytics',
      'Priority support',
      'Custom branding',
    ],
    cta: 'Upgrade to Starter',
    highlight: false,
  },
  {
    id: 'PRO',
    name: 'Pro',
    price: 149,
    period: '/mo',
    features: [
      'Unlimited documents',
      'Unlimited conversations',
      'Unlimited team members',
      'Full analytics suite',
      'Slack integration',
      'API access',
      'Dedicated support',
    ],
    cta: 'Upgrade to Pro',
    highlight: true,
  },
  {
    id: 'ENTERPRISE',
    name: 'Enterprise',
    price: null,
    period: '',
    features: [
      'Everything in Pro',
      'SSO / SAML',
      'Custom integrations',
      'SLA guarantee',
      'Dedicated CSM',
      'On-premise option',
    ],
    cta: 'Contact Sales',
    highlight: false,
  },
];

const DEMO_BILLING: BillingStatus = {
  plan: 'PRO',
  status: 'active',
  currentPeriodEnd: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
  limits: { documents: -1, conversations: -1, teamMembers: -1 },
  usage: { documents: 24, conversations: 1248, teamMembers: 3 },
};

function UsageBar({ used, limit, label }: { used: number; limit: number; label: string }) {
  const pct = limit === -1 ? 0 : Math.min(100, (used / limit) * 100);
  const isUnlimited = limit === -1;
  return (
    <div>
      <div className="flex justify-between text-micro text-text-secondary mb-1">
        <span>{label}</span>
        <span>{isUnlimited ? `${used} / ∞` : `${used} / ${limit}`}</span>
      </div>
      <div className="h-1.5 rounded-full bg-bg-surface-active overflow-hidden">
        {!isUnlimited && (
          <div
            className={cn(
              'h-full rounded-full transition-all duration-700',
              pct > 90 ? 'bg-color-error' : pct > 70 ? 'bg-color-warning' : 'bg-accent-primary'
            )}
            style={{ width: `${pct}%` }}
          />
        )}
        {isUnlimited && (
          <div className="h-full w-full rounded-full bg-gradient-to-r from-accent-primary/30 to-accent-primary opacity-60" />
        )}
      </div>
    </div>
  );
}

export default function BillingPage() {
  const { currentWorkspaceId } = useAuthStore();
  const [billing, setBilling] = useState<BillingStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpgrading, setIsUpgrading] = useState<string | null>(null);
  const [isPortalLoading, setIsPortalLoading] = useState(false);

  useEffect(() => {
    if (!currentWorkspaceId) return;
    setIsLoading(true);
    apiClient
      .get(`/workspaces/${currentWorkspaceId}/billing/status`)
      .then((r) => setBilling(r.data.data))
      .catch(() => setBilling(DEMO_BILLING))
      .finally(() => setIsLoading(false));
  }, [currentWorkspaceId]);

  const handleUpgrade = async (planId: string) => {
    if (!currentWorkspaceId) return;
    setIsUpgrading(planId);
    try {
      const r = await apiClient.post(
        `/workspaces/${currentWorkspaceId}/billing/checkout`,
        { plan: planId }
      );
      window.location.href = r.data.data.url;
    } catch {
      toast.error('Billing not configured — contact support');
    } finally {
      setIsUpgrading(null);
    }
  };

  const handlePortal = async () => {
    if (!currentWorkspaceId) return;
    setIsPortalLoading(true);
    try {
      const r = await apiClient.post(
        `/workspaces/${currentWorkspaceId}/billing/portal`
      );
      window.location.href = r.data.data.url;
    } catch {
      toast.error('Billing portal not available');
    } finally {
      setIsPortalLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="page-content space-y-sp-6 max-w-4xl">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 rounded-md" />
        <div className="grid grid-cols-4 gap-sp-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-md" />
          ))}
        </div>
      </div>
    );
  }

  const currentPlan = PLANS.find((p) => p.id === billing?.plan) || PLANS[0];

  return (
    <div className="page-content space-y-sp-8 max-w-4xl">
      <div>
        <h1 className="text-title-1 text-text-primary">Billing</h1>
        <p className="mt-1 text-small text-text-secondary">
          Manage your subscription and usage
        </p>
      </div>

      {/* Current plan summary */}
      <div className="rounded-md border border-border-default bg-bg-surface p-sp-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-sp-2 mb-1">
              <span className="text-title-2 font-bold text-text-primary">
                {currentPlan.name}
              </span>
              <span
                className={cn(
                  'text-micro px-2 py-0.5 rounded-full font-medium',
                  billing?.status === 'active'
                    ? 'bg-color-success-subtle text-color-success'
                    : billing?.status === 'trialing'
                    ? 'bg-color-info-subtle text-color-info'
                    : 'bg-color-warning-subtle text-color-warning'
                )}
              >
                {billing?.status?.charAt(0).toUpperCase() +
                  (billing?.status?.slice(1) || '')}
              </span>
            </div>
            {billing?.currentPeriodEnd && (
              <p className="text-small text-text-secondary">
                Next billing date:{' '}
                {new Date(billing.currentPeriodEnd).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            )}
          </div>
          {billing?.status !== 'none' && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handlePortal}
              isLoading={isPortalLoading}
              className="gap-1.5"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Manage Billing
            </Button>
          )}
        </div>

        {billing && (
          <div className="mt-sp-5 grid grid-cols-3 gap-sp-4">
            <UsageBar
              label="Documents"
              used={billing.usage.documents}
              limit={billing.limits.documents}
            />
            <UsageBar
              label="Conversations"
              used={billing.usage.conversations}
              limit={billing.limits.conversations}
            />
            <UsageBar
              label="Team Members"
              used={billing.usage.teamMembers}
              limit={billing.limits.teamMembers}
            />
          </div>
        )}
      </div>

      {/* Plan cards */}
      <div>
        <h2 className="text-body font-semibold text-text-primary mb-sp-4">
          Available Plans
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-sp-4">
          {PLANS.map((plan, i) => {
            const isCurrent = plan.id === billing?.plan;
            return (
              <div
                key={plan.id}
                className={cn(
                  'stagger-item relative rounded-lg border p-sp-5 flex flex-col gap-sp-4 transition-colors',
                  plan.highlight
                    ? 'border-accent-primary bg-accent-primary-subtle'
                    : 'border-border-default bg-bg-surface hover:border-border-strong'
                )}
                style={{ animationDelay: `${i * 80}ms` }}
              >
                {plan.highlight && (
                  <div className="absolute -top-px left-1/2 -translate-x-1/2">
                    <span className="text-micro font-semibold bg-accent-primary text-white px-3 py-0.5 rounded-b-md">
                      Most Popular
                    </span>
                  </div>
                )}

                <div>
                  <p className="text-small font-semibold text-text-primary">
                    {plan.name}
                  </p>
                  <div className="mt-1 flex items-baseline gap-0.5">
                    {plan.price === null ? (
                      <span className="text-title-1 font-bold text-text-primary">
                        Custom
                      </span>
                    ) : (
                      <>
                        <span className="text-title-1 font-bold text-text-primary">
                          ${plan.price}
                        </span>
                        <span className="text-small text-text-tertiary">
                          {plan.period}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <ul className="space-y-sp-2 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-sp-2 text-micro text-text-secondary">
                      <Check className="h-3.5 w-3.5 text-accent-primary shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>

                <Button
                  variant={isCurrent ? 'ghost' : plan.highlight ? 'primary' : 'secondary'}
                  size="sm"
                  disabled={isCurrent}
                  isLoading={isUpgrading === plan.id}
                  onClick={() => !isCurrent && handleUpgrade(plan.id)}
                  className="w-full"
                >
                  {isCurrent ? '✓ Current Plan' : plan.cta}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
