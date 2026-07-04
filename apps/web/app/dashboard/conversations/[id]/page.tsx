'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  User,
  Bot,
  UserCheck,
  Clock,
  AlertTriangle,
  CheckCircle,
  X,
  Send,
  MoreVertical,
  MessageSquare,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { toast } from '@/components/shared/Toast';
import { useAuthStore } from '@/stores/useAuthStore';
import apiClient from '@/lib/api-client';
import { formatRelativeTime, cn } from '@/lib/utils';

interface Message {
  id: string;
  role: 'USER' | 'ASSISTANT' | 'AGENT';
  content: string;
  confidence?: number;
  createdAt: string;
}

interface Conversation {
  id: string;
  visitorId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
  agent?: { name: string; email: string };
}

// ── Demo data ─────────────────────────────────────────────────

const DEMO_CONVERSATION: Conversation = {
  id: 'conv-1',
  visitorId: 'visitor_a3f8b2',
  status: 'ESCALATED',
  createdAt: new Date(Date.now() - 1800000).toISOString(),
  updatedAt: new Date(Date.now() - 300000).toISOString(),
  messages: [
    {
      id: 'm1',
      role: 'USER',
      content: 'Hi, I need help resetting my password.',
      createdAt: new Date(Date.now() - 1800000).toISOString(),
    },
    {
      id: 'm2',
      role: 'ASSISTANT',
      content:
        "Hello! I'd be happy to help you reset your password. You can reset your password by visiting the login page and clicking \"Forgot Password\". You'll receive an email with a reset link within a few minutes.",
      confidence: 0.91,
      createdAt: new Date(Date.now() - 1790000).toISOString(),
    },
    {
      id: 'm3',
      role: 'USER',
      content: "I tried that but I'm not receiving the email. I've checked my spam folder too.",
      createdAt: new Date(Date.now() - 1200000).toISOString(),
    },
    {
      id: 'm4',
      role: 'ASSISTANT',
      content:
        "I understand the frustration. If the email isn't arriving, your account might be registered under a different email address, or there could be a delivery issue. Could you double-check the email address you used to register?",
      confidence: 0.68,
      createdAt: new Date(Date.now() - 1195000).toISOString(),
    },
    {
      id: 'm5',
      role: 'USER',
      content: "I'm sure it's the right email. I need this resolved urgently.",
      createdAt: new Date(Date.now() - 600000).toISOString(),
    },
    {
      id: 'm6',
      role: 'ASSISTANT',
      content:
        "I've escalated your case to a human agent who will assist you shortly. Your support ticket has been filed. Our team typically responds within 30 minutes during business hours.",
      confidence: 0.45,
      createdAt: new Date(Date.now() - 595000).toISOString(),
    },
  ],
};

export default function ConversationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { currentWorkspaceId } = useAuthStore();
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [agentReply, setAgentReply] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const convId = params?.id as string;

  useEffect(() => {
    if (!currentWorkspaceId || !convId) return;
    setIsLoading(true);
    apiClient
      .get(`/workspaces/${currentWorkspaceId}/conversations/${convId}`)
      .then((r) => setConversation(r.data.data))
      .catch(() => setConversation(DEMO_CONVERSATION))
      .finally(() => setIsLoading(false));
  }, [currentWorkspaceId, convId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation?.messages]);

  const handleStatusChange = async (newStatus: string) => {
    if (!currentWorkspaceId || !conversation) return;
    try {
      await apiClient.patch(
        `/workspaces/${currentWorkspaceId}/conversations/${conversation.id}/status`,
        { status: newStatus }
      );
      setConversation({ ...conversation, status: newStatus });
      toast.success(`Conversation marked as ${newStatus.toLowerCase()}`);
    } catch {
      // Demo mode — update locally
      setConversation({ ...conversation, status: newStatus });
      toast.success(`Conversation marked as ${newStatus.toLowerCase()}`);
    }
  };

  const handleSendReply = async () => {
    if (!agentReply.trim() || !currentWorkspaceId || !conversation) return;
    setIsSending(true);
    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      role: 'AGENT',
      content: agentReply,
      createdAt: new Date().toISOString(),
    };
    try {
      await apiClient.post(
        `/workspaces/${currentWorkspaceId}/conversations/${conversation.id}/reply`,
        { content: agentReply }
      );
    } catch {
      // Demo mode — continue
    }
    setConversation({
      ...conversation,
      messages: [...conversation.messages, newMsg],
    });
    setAgentReply('');
    setIsSending(false);
  };

  if (isLoading) {
    return (
      <div className="page-content h-full flex flex-col gap-sp-4 p-sp-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="flex-1 rounded-md" />
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="page-content p-sp-6 text-text-secondary">
        Conversation not found.
      </div>
    );
  }

  const canReply =
    conversation.status === 'ESCALATED' || conversation.status === 'ACTIVE';

  return (
    <div className="page-content h-full flex flex-col max-h-[calc(100vh-64px)]">
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-sp-6 py-sp-4 border-b border-border-default bg-bg-surface shrink-0">
        <div className="flex items-center gap-sp-3">
          <button
            onClick={() => router.back()}
            className="p-1.5 rounded hover:bg-bg-surface-hover transition-colors text-text-secondary hover:text-text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-sp-2">
              <span className="text-small font-semibold text-text-primary">
                {conversation.visitorId}
              </span>
              <StatusBadge status={conversation.status} />
            </div>
            <p className="text-micro text-text-tertiary mt-0.5">
              Started {formatRelativeTime(conversation.createdAt)} ·{' '}
              {conversation.messages.length} messages
            </p>
          </div>
        </div>

        {/* Status actions */}
        <div className="flex items-center gap-sp-2">
          {conversation.status !== 'RESOLVED' && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleStatusChange('RESOLVED')}
              className="gap-1.5"
            >
              <CheckCircle className="h-3.5 w-3.5" />
              Resolve
            </Button>
          )}
          {conversation.status !== 'CLOSED' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleStatusChange('CLOSED')}
              className="gap-1.5 text-text-tertiary"
            >
              <X className="h-3.5 w-3.5" />
              Close
            </Button>
          )}
        </div>
      </div>

      {/* ── Messages ── */}
      <div className="flex-1 overflow-y-auto px-sp-6 py-sp-4 space-y-sp-4">
        {conversation.messages.map((msg, i) => (
          <div
            key={msg.id}
            className={cn(
              'stagger-item flex gap-sp-3',
              msg.role === 'USER' ? 'flex-row' : 'flex-row'
            )}
            style={{ animationDelay: `${i * 30}ms` }}
          >
            {/* Avatar */}
            <div
              className={cn(
                'shrink-0 h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold',
                msg.role === 'USER'
                  ? 'bg-bg-surface-active text-text-secondary'
                  : msg.role === 'ASSISTANT'
                  ? 'bg-accent-primary-subtle text-accent-primary'
                  : 'bg-color-success-subtle text-color-success'
              )}
            >
              {msg.role === 'USER' ? (
                <User className="h-4 w-4" />
              ) : msg.role === 'ASSISTANT' ? (
                <Bot className="h-4 w-4" />
              ) : (
                <UserCheck className="h-4 w-4" />
              )}
            </div>

            {/* Bubble */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-sp-2 mb-1">
                <span className="text-micro font-semibold text-text-secondary">
                  {msg.role === 'USER'
                    ? 'Visitor'
                    : msg.role === 'ASSISTANT'
                    ? 'AI Assistant'
                    : 'Human Agent'}
                </span>
                <span className="text-micro text-text-tertiary">
                  {formatRelativeTime(msg.createdAt)}
                </span>
                {msg.confidence !== undefined && (
                  <span
                    className={cn(
                      'text-micro px-1.5 py-0.5 rounded-full font-medium',
                      msg.confidence >= 0.8
                        ? 'bg-color-success-subtle text-color-success'
                        : msg.confidence >= 0.5
                        ? 'bg-color-warning-subtle text-color-warning'
                        : 'bg-color-error-subtle text-color-error'
                    )}
                  >
                    {Math.round(msg.confidence * 100)}% confidence
                  </span>
                )}
              </div>
              <div
                className={cn(
                  'rounded-lg px-sp-3 py-sp-2 text-small leading-relaxed',
                  msg.role === 'USER'
                    ? 'bg-bg-surface border border-border-default text-text-primary'
                    : msg.role === 'ASSISTANT'
                    ? 'bg-accent-primary-subtle border border-accent-primary/20 text-text-primary'
                    : 'bg-color-success-subtle border border-color-success/20 text-text-primary'
                )}
              >
                {msg.content}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* ── Agent Reply ── */}
      {canReply && (
        <div className="shrink-0 border-t border-border-default px-sp-6 py-sp-4 bg-bg-surface">
          <div className="flex items-start gap-sp-3">
            <div className="shrink-0 h-8 w-8 rounded-full bg-color-success-subtle flex items-center justify-center">
              <UserCheck className="h-4 w-4 text-color-success" />
            </div>
            <div className="flex-1 flex items-end gap-sp-2">
              <textarea
                value={agentReply}
                onChange={(e) => setAgentReply(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                    handleSendReply();
                  }
                }}
                placeholder="Type your reply as a human agent… (Ctrl+Enter to send)"
                rows={2}
                className="flex-1 rounded-md border border-border-default bg-bg-inset px-sp-3 py-sp-2 text-small text-text-primary placeholder:text-text-tertiary resize-none focus:outline-none focus:border-accent-primary transition-colors"
              />
              <Button
                size="sm"
                onClick={handleSendReply}
                isLoading={isSending}
                disabled={!agentReply.trim()}
                className="gap-1.5 shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                Send
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
