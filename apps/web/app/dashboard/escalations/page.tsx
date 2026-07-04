'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Clock, MessageSquare, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthStore } from '@/stores/useAuthStore';
import apiClient from '@/lib/api-client';
import { formatRelativeTime, truncate, cn } from '@/lib/utils';
import Link from 'next/link';

interface Escalation {
  id: string;
  visitorId: string;
  status: string;
  escalatedAt: string;
  updatedAt: string;
  _count: { messages: number };
  messages: Array<{ content: string; role: string; createdAt: string }>;
}

const MOCK_ESCALATIONS: Escalation[] = [
  {
    id: 'conv_escalate_1',
    visitorId: 'visitor_a3f8b2',
    status: 'ESCALATED',
    escalatedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    _count: { messages: 8 },
    messages: [
      { role: 'USER', content: 'I was charged twice this month, I need a refund immediately', createdAt: new Date().toISOString() },
    ],
  },
  {
    id: 'conv_escalate_2',
    visitorId: 'visitor_d9k2m1',
    status: 'ESCALATED',
    escalatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    _count: { messages: 4 },
    messages: [
      { role: 'USER', content: 'Our Enterprise SLA uptime guarantee isn\'t being met — we\'ve had 3 outages this month', createdAt: new Date().toISOString() },
    ],
  },
];

export default function EscalationsPage() {
  const { currentWorkspaceId } = useAuthStore();
  const [escalations, setEscalations] = useState<Escalation[]>(MOCK_ESCALATIONS);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!currentWorkspaceId) return;
    apiClient
      .get(`/workspaces/${currentWorkspaceId}/conversations`, {
        params: { status: 'ESCALATED', limit: 50 },
      })
      .then((r) => setEscalations(r.data.data || []))
      .catch(() => setEscalations(MOCK_ESCALATIONS))
      .finally(() => setIsLoading(false));
  }, [currentWorkspaceId]);

  return (
    <div className="page-content space-y-8 p-6 lg:p-8 max-w-[1400px]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-text-primary">Escalation Queue</h1>
          <p className="mt-1 text-[13px] text-text-secondary">
            High-priority conversations that require human intervention.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-rose-500/10 text-rose-500 px-3 py-1.5 rounded-lg border border-rose-500/20">
          <AlertTriangle className="h-4 w-4" />
          <span className="text-[13px] font-bold">{escalations.length} Active Escalations</span>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : escalations.length === 0 ? (
        <div className="rounded-xl border border-border-default bg-bg-surface overflow-hidden shadow-sm py-20 px-6 text-center animate-fade-in flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-6 shadow-inner">
             <CheckCircle2 className="w-8 h-8 text-emerald-500" />
          </div>
          <h3 className="text-[18px] font-bold text-text-primary mb-2">No Escalations</h3>
          <p className="text-[13px] text-text-secondary max-w-sm">
            Your AI agent is successfully handling all visitor queries independently.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {escalations.map((conv, i) => {
            const lastUserMsg = [...conv.messages].reverse().find((m) => m.role === 'USER') || conv.messages[0];
            return (
              <div
                key={conv.id}
                className="stagger-item flex flex-col justify-between rounded-xl border border-border-default bg-bg-surface p-5 hover:border-border-strong hover:shadow-lg transition-all"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div>
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500/20 to-orange-500/20 border border-rose-500/30 flex items-center justify-center text-[12px] font-bold text-rose-500">
                          {conv.visitorId.replace('visitor_', '').slice(0, 2).toUpperCase()}
                       </div>
                       <div>
                         <p className="text-[14px] font-semibold text-text-primary truncate max-w-[120px]">
                           {conv.visitorId}
                         </p>
                         <div className="flex items-center gap-1 mt-0.5 text-[11px] font-medium text-rose-500">
                           <Clock className="h-3 w-3" />
                           Waiting {formatRelativeTime(conv.escalatedAt || conv.updatedAt)}
                         </div>
                       </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-text-tertiary bg-bg-inset px-2 py-1 rounded">
                      <MessageSquare className="h-3 w-3" />
                      {conv._count.messages}
                    </div>
                  </div>

                  {/* Last message */}
                  <div className="rounded-lg bg-bg-inset border border-border-subtle p-3 mb-5 relative">
                    <div className="absolute -left-1.5 top-3 w-3 h-3 bg-bg-inset border-l border-t border-border-subtle transform -rotate-45" />
                    <p className="text-[13px] text-text-secondary leading-relaxed line-clamp-3">
                      "{truncate(lastUserMsg?.content || 'Needs attention', 120)}"
                    </p>
                  </div>
                </div>

                <Link href={`/dashboard/conversations/${conv.id}`} className="w-full relative group block">
                  <Button
                    className="w-full gap-2 transition-all bg-bg-surface border border-border-strong text-text-primary hover:bg-rose-500 hover:text-white hover:border-rose-500/50"
                  >
                    Take Over Chat
                    <ArrowRight className="h-4 w-4 opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
                  </Button>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
