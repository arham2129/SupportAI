'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { MessageSquare, Filter, Search, ArrowRight, UserCircle, MessageCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { SkeletonTable } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { useAuthStore } from '@/stores/useAuthStore';
import apiClient from '@/lib/api-client';
import { formatRelativeTime, truncate, cn } from '@/lib/utils';

type StatusFilter = 'ALL' | 'ACTIVE' | 'ESCALATED' | 'RESOLVED' | 'CLOSED';

const STATUS_FILTERS: { id: StatusFilter; label: string; count?: number }[] = [
  { id: 'ALL', label: 'All Messages' },
  { id: 'ACTIVE', label: 'Active', count: 0 },
  { id: 'ESCALATED', label: 'Escalations', count: 2 },
  { id: 'RESOLVED', label: 'Resolved' },
  { id: 'CLOSED', label: 'Closed' },
];

interface Conversation {
  id: string;
  visitorId: string;
  status: string;
  updatedAt: string;
  _count: { messages: number };
  messages: Array<{ content: string; role: string }>;
}

export default function ConversationsPage() {
  const { currentWorkspaceId } = useAuthStore();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>('ALL');
  const [search, setSearch] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (!currentWorkspaceId) return;
    setIsLoading(true);
    apiClient
      .get(`/workspaces/${currentWorkspaceId}/conversations`, {
        params: { status: filter === 'ALL' ? undefined : filter, limit: 50 },
      })
      .then((r) => setConversations(r.data.data || []))
      .catch(() => setConversations([]))
      .finally(() => setIsLoading(false));
  }, [currentWorkspaceId, filter]);

  const filtered = search
    ? conversations.filter(
        (c) =>
          c.visitorId.toLowerCase().includes(search.toLowerCase()) ||
          c.messages?.[0]?.content.toLowerCase().includes(search.toLowerCase())
      )
    : conversations;

  return (
    <div className="page-content space-y-8 p-6 lg:p-8 max-w-[1400px]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-text-primary">Conversations Inbox</h1>
          <p className="mt-1 text-[13px] text-text-secondary">
            Monitor, intervene, and analyze AI-led interactions in real-time
          </p>
        </div>
      </div>

      {/* Modern Filter Strip */}
      <div className="flex flex-col md:flex-row items-center gap-4 justify-between bg-bg-surface rounded-xl border border-border-default p-4 shadow-sm">
        <div className="flex items-center gap-1 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto hide-scrollbar">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s.id}
              onClick={() => setFilter(s.id)}
              className={cn(
                'relative flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 whitespace-nowrap',
                filter === s.id
                  ? 'bg-text-primary text-bg-surface shadow-[0_2px_10px_rgba(0,0,0,0.1)]'
                  : 'text-text-secondary hover:bg-bg-surface-hover hover:text-text-primary'
              )}
            >
              {s.label}
              {s.id === 'ESCALATED' && s.count !== undefined && filter !== s.id && (
                <span className="flex h-5 items-center justify-center rounded-full bg-rose-500/10 px-2 text-[10px] font-bold text-rose-500 ring-1 ring-inset ring-rose-500/20">
                  {s.count}
                </span>
              )}
            </button>
          ))}
        </div>
        
        <div className="relative w-full md:w-80 shrink-0">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-text-tertiary" />
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search visitor ID or message..."
            className="w-full bg-bg-inset border border-border-strong rounded-lg pl-10 pr-4 py-2.5 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary transition-all shadow-inner"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="rounded-xl border border-border-default bg-bg-surface overflow-hidden shadow-sm">
        {isLoading ? (
          <SkeletonTable rows={8} cols={5} />
        ) : filtered.length === 0 ? (
          <div className="py-20 px-6 text-center animate-fade-in flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-bg-inset border border-border-strong flex items-center justify-center mb-6 shadow-inner">
               <MessageCircle className="w-8 h-8 text-text-tertiary" />
            </div>
            <h3 className="text-[18px] font-bold text-text-primary mb-2">Inbox Zero</h3>
            <p className="text-[13px] text-text-secondary max-w-sm">
              {search 
                ? "No conversations match your search criteria. Try clearing the filters."
                : "Your AI agent hasn't received any messages in this category yet. When visitors chat, threads will appear here."}
            </p>
            {search && (
              <Button variant="secondary" onClick={() => setSearch('')} className="mt-6">
                Clear Search
              </Button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-border-subtle">
            {filtered.map((conv, i) => (
              <Link
                href={`/dashboard/conversations/${conv.id}`}
                key={conv.id}
                className="group block stagger-item hover:bg-bg-surface-hover/60 transition-colors"
                style={{ animationDelay: `${i * 30}ms` }}
              >
                <div className="px-6 py-5 flex items-center gap-6">
                  {/* Visitor Avatar */}
                  <div className="shrink-0 relative">
                     <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center text-[13px] font-bold text-indigo-400">
                        {conv.visitorId.replace('visitor_', '').slice(0, 2).toUpperCase()}
                     </div>
                     {conv.status === 'ESCALATED' && (
                       <div className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-500 ring-2 ring-bg-surface flex items-center justify-center animate-bounce-subtle">
                         <span className="sr-only">Needs human attention</span>
                       </div>
                     )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1.5">
                      <span className="text-[14px] font-semibold text-text-primary truncate">
                        {conv.visitorId}
                      </span>
                      <StatusBadge status={conv.status} />
                    </div>
                    <div className="flex items-center gap-2 text-[13px] text-text-secondary">
                      <span className="truncate max-w-xl text-text-secondary/80">
                        {conv.messages?.[0]?.content || '—'}
                      </span>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="shrink-0 flex flex-col items-end gap-2 px-4 border-l border-border-subtle pl-6">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-text-tertiary">
                      <MessageCircle className="w-3.5 h-3.5" />
                      {conv._count.messages}
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-text-tertiary">
                      <Clock className="w-3.5 h-3.5" />
                      {formatRelativeTime(conv.updatedAt)}
                    </div>
                  </div>

                  {/* Action chevron */}
                  <div className="shrink-0 w-8 flex justify-end">
                    <div className="w-8 h-8 rounded-full bg-bg-inset border border-border-strong flex items-center justify-center text-text-tertiary group-hover:bg-accent-primary group-hover:text-white group-hover:border-transparent transition-all duration-300 transform group-hover:translate-x-1 shadow-sm">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
