'use client';

import { useEffect, useState } from 'react';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SkeletonTable } from '@/components/ui/Skeleton';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { toast } from '@/components/shared/Toast';
import { useAuthStore } from '@/stores/useAuthStore';
import apiClient from '@/lib/api-client';
import { formatDate } from '@/lib/utils';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type SettingsTab = 'workspace' | 'billing' | 'team';

interface BillingStatus {
  plan: string;
  usage: { messagesThisMonth: number; documentsTotal: number };
  limits: { messagesPerMonth: number | null; documentsTotal: number | null };
}

interface Member {
  id: string;
  role: string;
  joinedAt: string;
  user: { id: string; email: string; name: string; avatarUrl?: string | null };
}

export default function SettingsPage() {
  const { currentWorkspaceId, getCurrentWorkspace } = useAuthStore();
  const workspace = getCurrentWorkspace();
  const [tab, setTab] = useState<SettingsTab>('workspace');
  const [billing, setBilling] = useState<BillingStatus | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoadingBilling, setIsLoadingBilling] = useState(false);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);
  const [workspaceName, setWorkspaceName] = useState(workspace?.name || '');
  const [isSaving, setIsSaving] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<string | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [isInviting, setIsInviting] = useState(false);

  useEffect(() => {
    if (tab === 'billing' && currentWorkspaceId && !billing) {
      setIsLoadingBilling(true);
      apiClient.get(`/workspaces/${currentWorkspaceId}/billing/status`)
        .then((r) => setBilling(r.data.data))
        .finally(() => setIsLoadingBilling(false));
    }
    if (tab === 'team' && currentWorkspaceId && members.length === 0) {
      setIsLoadingMembers(true);
      apiClient.get(`/workspaces/${currentWorkspaceId}`)
        .then((r) => setMembers(r.data.data.members || []))
        .finally(() => setIsLoadingMembers(false));
    }
  }, [tab, currentWorkspaceId]);

  const handleSaveWorkspace = async () => {
    if (!currentWorkspaceId) return;
    setIsSaving(true);
    try {
      await apiClient.patch(`/workspaces/${currentWorkspaceId}`, { name: workspaceName });
      toast.success('Workspace updated');
    } catch { toast.error('Failed to update'); }
    finally { setIsSaving(false); }
  };

  const handleUpgrade = async (priceId: string) => {
    if (!currentWorkspaceId) return;
    try {
      const resp = await apiClient.post(`/workspaces/${currentWorkspaceId}/billing/checkout`, { priceId });
      window.location.href = resp.data.data.checkoutUrl;
    } catch { toast.error('Billing not configured in demo mode'); }
  };

  const handleManageBilling = async () => {
    if (!currentWorkspaceId) return;
    try {
      const resp = await apiClient.post(`/workspaces/${currentWorkspaceId}/billing/portal`);
      window.location.href = resp.data.data.portalUrl;
    } catch { toast.error('Billing portal not available'); }
  };

  const handleInvite = async () => {
    if (!currentWorkspaceId || !inviteEmail) return;
    setIsInviting(true);
    try {
      const resp = await apiClient.post(`/workspaces/${currentWorkspaceId}/invite`, {
        email: inviteEmail, role: 'MEMBER',
      });
      setMembers((m) => [...m, resp.data.data]);
      setInviteEmail('');
      toast.success('Member invited');
    } catch (e: unknown) {
      toast.error((e as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to invite');
    } finally { setIsInviting(false); }
  };

  const handleRemoveMember = async () => {
    if (!currentWorkspaceId || !removeTarget) return;
    setIsRemoving(true);
    try {
      await apiClient.delete(`/workspaces/${currentWorkspaceId}/members/${removeTarget}`);
      setMembers((m) => m.filter((mem) => mem.id !== removeTarget));
      toast.success('Member removed');
    } catch { toast.error('Failed to remove member'); }
    finally { setIsRemoving(false); setRemoveTarget(null); }
  };

  const TABS: Array<{ id: SettingsTab; label: string }> = [
    { id: 'workspace', label: 'Workspace' },
    { id: 'billing', label: 'Billing' },
    { id: 'team', label: 'Team' },
  ];

  const usagePercent = (used: number, limit: number | null) =>
    limit === null ? 0 : Math.min((used / limit) * 100, 100);

  return (
    <div className="page-content space-y-sp-6 max-w-2xl">
      <div>
        <h1 className="text-title-1 text-text-primary">Settings</h1>
        <p className="mt-1 text-small text-text-secondary">Manage your workspace</p>
      </div>

      <div className="rounded-md border border-border-default bg-bg-surface">
        <div className="flex border-b border-border-default">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'px-sp-4 py-sp-3 text-small font-medium transition-colors border-b-2 -mb-px',
                tab === t.id
                  ? 'border-accent-primary text-text-primary'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-sp-6 space-y-sp-5">
          {/* ===== WORKSPACE TAB ===== */}
          {tab === 'workspace' && (
            <>
              <Input
                label="Workspace Name"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
              />
              <div className="flex justify-end">
                <Button onClick={handleSaveWorkspace} isLoading={isSaving}>Save Changes</Button>
              </div>
            </>
          )}

          {/* ===== BILLING TAB ===== */}
          {tab === 'billing' && (
            isLoadingBilling ? (
              <div className="space-y-sp-4">
                <div className="h-16 skeleton-shimmer rounded-md" />
                <div className="h-24 skeleton-shimmer rounded-md" />
              </div>
            ) : billing ? (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-small text-text-secondary">Current plan</p>
                    <div className="flex items-center gap-sp-2 mt-1">
                      <StatusBadge status={billing.plan} />
                      <span className="text-body-medium text-text-primary">{billing.plan}</span>
                    </div>
                  </div>
                  <Button variant="secondary" size="sm" onClick={handleManageBilling}>
                    Manage Billing
                  </Button>
                </div>

                {/* Usage bars */}
                <div className="space-y-sp-4">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-small text-text-secondary">Messages this month</span>
                      <span className="text-small text-text-primary font-medium">
                        {billing.usage.messagesThisMonth} / {billing.limits.messagesPerMonth ?? '∞'}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-bg-inset overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          usagePercent(billing.usage.messagesThisMonth, billing.limits.messagesPerMonth) >= 100
                            ? 'bg-error'
                            : usagePercent(billing.usage.messagesThisMonth, billing.limits.messagesPerMonth) >= 80
                            ? 'bg-warning'
                            : 'bg-accent-primary'
                        )}
                        style={{ width: `${usagePercent(billing.usage.messagesThisMonth, billing.limits.messagesPerMonth)}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-small text-text-secondary">Documents</span>
                      <span className="text-small text-text-primary font-medium">
                        {billing.usage.documentsTotal} / {billing.limits.documentsTotal ?? '∞'}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-bg-inset overflow-hidden">
                      <div
                        className="h-full rounded-full bg-accent-primary transition-all"
                        style={{ width: `${usagePercent(billing.usage.documentsTotal, billing.limits.documentsTotal)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {billing.plan === 'FREE' && (
                  <div className="rounded-md border border-accent-primary/20 bg-accent-primary/5 p-sp-4">
                    <p className="text-small font-medium text-text-primary mb-sp-2">Upgrade to Pro</p>
                    <p className="text-micro text-text-secondary mb-sp-3">
                      Get 2,000 messages/month, 50 documents, and custom branding for $29/month
                    </p>
                    <Button size="sm" onClick={() => handleUpgrade(process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO || 'price_pro')}>
                      Upgrade to Pro — $29/mo
                    </Button>
                  </div>
                )}
              </>
            ) : null
          )}

          {/* ===== TEAM TAB ===== */}
          {tab === 'team' && (
            <>
              {/* Invite form */}
              <div className="flex gap-sp-2">
                <Input
                  placeholder="colleague@company.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={handleInvite} isLoading={isInviting} disabled={!inviteEmail.trim()}>
                  Invite
                </Button>
              </div>

              {/* Members table */}
              {isLoadingMembers ? (
                <SkeletonTable rows={3} cols={4} />
              ) : (
                <div className="rounded-md border border-border-default overflow-hidden">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border-subtle">
                        <th className="px-sp-4 py-sp-2 text-left text-caption uppercase text-text-tertiary font-medium">Member</th>
                        <th className="px-sp-4 py-sp-2 text-left text-caption uppercase text-text-tertiary font-medium">Role</th>
                        <th className="px-sp-4 py-sp-2 text-left text-caption uppercase text-text-tertiary font-medium">Joined</th>
                        <th className="px-sp-4 py-sp-2" />
                      </tr>
                    </thead>
                    <tbody>
                      {members.map((m) => (
                        <tr key={m.id} className="border-b border-border-subtle hover:bg-bg-surface-hover">
                          <td className="px-sp-4 py-sp-3">
                            <div className="flex items-center gap-sp-2">
                              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-primary/20 text-caption font-semibold text-accent-primary">
                                {m.user.name.charAt(0)}
                              </div>
                              <div>
                                <p className="text-small font-medium text-text-primary">{m.user.name}</p>
                                <p className="text-micro text-text-tertiary">{m.user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-sp-4 py-sp-3">
                            <Badge variant={m.role === 'OWNER' ? 'accent' : m.role === 'ADMIN' ? 'info' : 'neutral'} size="sm">
                              {m.role}
                            </Badge>
                          </td>
                          <td className="px-sp-4 py-sp-3 text-small text-text-tertiary">
                            {formatDate(m.joinedAt)}
                          </td>
                          <td className="px-sp-4 py-sp-3 text-right">
                            {m.role !== 'OWNER' && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-text-tertiary hover:text-error"
                                onClick={() => setRemoveTarget(m.id)}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!removeTarget}
        onClose={() => setRemoveTarget(null)}
        onConfirm={handleRemoveMember}
        title="Remove Member"
        description="Are you sure you want to remove this team member? They will lose access to the workspace immediately."
        confirmLabel="Remove Member"
        isDestructive
        isLoading={isRemoving}
      />
    </div>
  );
}
