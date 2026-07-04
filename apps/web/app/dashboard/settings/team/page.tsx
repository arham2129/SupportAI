'use client';

import { useEffect, useState } from 'react';
import { Users, Crown, Shield, User, Plus, Trash2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { toast } from '@/components/shared/Toast';
import { useAuthStore } from '@/stores/useAuthStore';
import apiClient from '@/lib/api-client';
import { formatRelativeTime } from '@/lib/utils';

type Role = 'OWNER' | 'ADMIN' | 'MEMBER';

interface Member {
  id: string;
  role: Role;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string;
  };
}

const ROLE_ICONS: Record<Role, React.ReactNode> = {
  OWNER: <Crown className="h-3.5 w-3.5 text-yellow-500" />,
  ADMIN: <Shield className="h-3.5 w-3.5 text-blue-400" />,
  MEMBER: <User className="h-3.5 w-3.5 text-text-tertiary" />,
};

const DEMO_MEMBERS: Member[] = [
  {
    id: 'm1',
    role: 'OWNER',
    createdAt: new Date(Date.now() - 2592000000).toISOString(),
    user: { id: 'u1', name: 'Alex Johnson', email: 'alex@techflow.io' },
  },
  {
    id: 'm2',
    role: 'ADMIN',
    createdAt: new Date(Date.now() - 1296000000).toISOString(),
    user: { id: 'u2', name: 'Maria Garcia', email: 'maria@techflow.io' },
  },
  {
    id: 'm3',
    role: 'MEMBER',
    createdAt: new Date(Date.now() - 604800000).toISOString(),
    user: { id: 'u3', name: 'James Chen', email: 'james@techflow.io' },
  },
];

export default function TeamSettingsPage() {
  const { currentWorkspaceId } = useAuthStore();
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'ADMIN' | 'MEMBER'>('MEMBER');
  const [isInviting, setIsInviting] = useState(false);
  const [showInviteForm, setShowInviteForm] = useState(false);

  useEffect(() => {
    if (!currentWorkspaceId) return;
    setIsLoading(true);
    apiClient
      .get(`/workspaces/${currentWorkspaceId}/members`)
      .then((r) => setMembers(r.data.data || []))
      .catch(() => setMembers(DEMO_MEMBERS))
      .finally(() => setIsLoading(false));
  }, [currentWorkspaceId]);

  const handleInvite = async () => {
    if (!inviteEmail.trim() || !currentWorkspaceId) return;
    setIsInviting(true);
    try {
      await apiClient.post(`/workspaces/${currentWorkspaceId}/members/invite`, {
        email: inviteEmail,
        role: inviteRole,
      });
      toast.success(`Invitation sent to ${inviteEmail}`);
      setInviteEmail('');
      setShowInviteForm(false);
    } catch {
      // Demo mode
      toast.success(`Invitation sent to ${inviteEmail} (demo)`);
      setInviteEmail('');
      setShowInviteForm(false);
    } finally {
      setIsInviting(false);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!currentWorkspaceId) return;
    try {
      await apiClient.delete(
        `/workspaces/${currentWorkspaceId}/members/${memberId}`
      );
      setMembers(members.filter((m) => m.id !== memberId));
      toast.success('Member removed');
    } catch {
      setMembers(members.filter((m) => m.id !== memberId));
      toast.success('Member removed (demo)');
    }
  };

  return (
    <div className="page-content space-y-sp-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-title-1 text-text-primary">Team Members</h1>
          <p className="mt-1 text-small text-text-secondary">
            Manage who has access to your workspace
          </p>
        </div>
        <Button
          onClick={() => setShowInviteForm(!showInviteForm)}
          className="gap-1.5"
        >
          <Plus className="h-4 w-4" />
          Invite Member
        </Button>
      </div>

      {/* Invite Form */}
      {showInviteForm && (
        <div className="rounded-md border border-border-default bg-bg-surface p-sp-5 space-y-sp-4 animate-slide-down">
          <h3 className="text-small font-semibold text-text-primary">
            Invite a team member
          </h3>
          <div className="flex gap-sp-3">
            <Input
              placeholder="colleague@company.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="flex-1"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as 'ADMIN' | 'MEMBER')}
              className="rounded border border-border-default bg-bg-inset px-sp-3 text-small text-text-primary focus:outline-none focus:border-accent-primary"
            >
              <option value="MEMBER">Member</option>
              <option value="ADMIN">Admin</option>
            </select>
            <Button onClick={handleInvite} isLoading={isInviting}>
              Send Invite
            </Button>
          </div>
        </div>
      )}

      {/* Members List */}
      <div className="rounded-md border border-border-default bg-bg-surface overflow-hidden">
        {isLoading ? (
          <div className="p-sp-4 space-y-sp-3">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-12 rounded" />
            ))}
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border-subtle">
                <th className="px-sp-4 py-sp-3 text-left text-caption uppercase text-text-tertiary font-medium">
                  Member
                </th>
                <th className="px-sp-4 py-sp-3 text-left text-caption uppercase text-text-tertiary font-medium">
                  Role
                </th>
                <th className="px-sp-4 py-sp-3 text-left text-caption uppercase text-text-tertiary font-medium">
                  Joined
                </th>
                <th className="px-sp-4 py-sp-3" />
              </tr>
            </thead>
            <tbody>
              {members.map((member, i) => (
                <tr
                  key={member.id}
                  className="stagger-item border-b border-border-subtle last:border-0"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <td className="px-sp-4 py-sp-3">
                    <div className="flex items-center gap-sp-3">
                      <div className="h-8 w-8 rounded-full bg-accent-primary-subtle flex items-center justify-center text-xs font-semibold text-accent-primary">
                        {member.user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-small font-medium text-text-primary">
                          {member.user.name}
                        </p>
                        <p className="text-micro text-text-tertiary">
                          {member.user.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-sp-4 py-sp-3">
                    <div className="flex items-center gap-1.5 text-small text-text-secondary">
                      {ROLE_ICONS[member.role]}
                      {member.role.charAt(0) + member.role.slice(1).toLowerCase()}
                    </div>
                  </td>
                  <td className="px-sp-4 py-sp-3 text-micro text-text-tertiary">
                    {formatRelativeTime(member.createdAt)}
                  </td>
                  <td className="px-sp-4 py-sp-3 text-right">
                    {member.role !== 'OWNER' && (
                      <button
                        onClick={() => handleRemoveMember(member.id)}
                        className="p-1.5 rounded hover:bg-color-error-subtle transition-colors text-text-tertiary hover:text-color-error"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Roles info */}
      <div className="rounded-md border border-border-default bg-bg-surface p-sp-5">
        <h3 className="text-small font-semibold text-text-primary mb-sp-3">
          Role Permissions
        </h3>
        <div className="space-y-sp-2 text-small text-text-secondary">
          <div className="flex items-start gap-sp-2">
            {ROLE_ICONS['OWNER']}
            <div>
              <span className="font-medium text-text-primary">Owner</span> —
              Full access, billing, can delete workspace
            </div>
          </div>
          <div className="flex items-start gap-sp-2">
            {ROLE_ICONS['ADMIN']}
            <div>
              <span className="font-medium text-text-primary">Admin</span> —
              Manage knowledge base, chatbot, conversations, team members
            </div>
          </div>
          <div className="flex items-start gap-sp-2">
            {ROLE_ICONS['MEMBER']}
            <div>
              <span className="font-medium text-text-primary">Member</span> —
              View and respond to conversations, view analytics
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
