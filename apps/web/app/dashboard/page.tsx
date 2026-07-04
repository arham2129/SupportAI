'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  MessageSquare, Upload, BarChart3, AlertTriangle,
  ArrowUpRight, Bot, Zap, TrendingUp, FileText,
  CheckCircle2, Clock, Users, Activity, ExternalLink,
  ChevronRight, Plus, Circle,
} from 'lucide-react';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/useAuthStore';
import apiClient from '@/lib/api-client';
import { formatRelativeTime, formatMs, truncate, cn } from '@/lib/utils';
import {
  AreaChart, Area, ResponsiveContainer, Tooltip, XAxis,
} from 'recharts';

// ── Sparkline data generators ─────────────────────────────────
function genSparkline(length = 14, base = 10, variance = 5) {
  return Array.from({ length }, () => Math.max(1, base + (Math.random() - 0.5) * variance * 2));
}

// ── Rich demo data ─────────────────────────────────────────────
const DEMO_CONVS = [
  { id: 'c1', visitorId: 'visitor_a3f8b2', status: 'ESCALATED', updatedAt: new Date(Date.now() - 300000).toISOString(), _count: { messages: 8 }, messages: [{ content: 'My subscription was charged twice this month.' }] },
  { id: 'c2', visitorId: 'visitor_d9k2m1', status: 'ACTIVE', updatedAt: new Date(Date.now() - 720000).toISOString(), _count: { messages: 4 }, messages: [{ content: 'How do I export all my data to CSV?' }] },
  { id: 'c3', visitorId: 'visitor_p7x4r3', status: 'RESOLVED', updatedAt: new Date(Date.now() - 1800000).toISOString(), _count: { messages: 6 }, messages: [{ content: 'Can you help me reset my two-factor authentication?' }] },
  { id: 'c4', visitorId: 'visitor_q2n8s5', status: 'ACTIVE', updatedAt: new Date(Date.now() - 2700000).toISOString(), _count: { messages: 3 }, messages: [{ content: 'What is the difference between the Starter and Pro plans?' }] },
  { id: 'c5', visitorId: 'visitor_f1j6v9', status: 'RESOLVED', updatedAt: new Date(Date.now() - 5400000).toISOString(), _count: { messages: 5 }, messages: [{ content: 'I need to add another team member to my workspace.' }] },
];

const DEMO_STATS = {
  totalConversations: 287,
  resolutionRate: 80,
  avgResponseTimeMs: 1420,
  escalations: 2,
};

function generateChartData() {
  return Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    return {
      date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      conversations: Math.floor(8 + Math.random() * 14),
      resolved: Math.floor(6 + Math.random() * 10),
    };
  });
}

const CHART_DATA = generateChartData();

// ── Activity feed ────────────────────────────────────────────
const ACTIVITY = [
  { id: 1, type: 'resolved', text: 'AI resolved a billing inquiry', time: '2m ago', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { id: 2, type: 'escalated', text: 'Conversation escalated to human agent', time: '14m ago', color: 'text-amber-400', bg: 'bg-amber-500/10' },
  { id: 3, type: 'upload', text: 'New document "Pricing FAQ" processed', time: '1h ago', color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
  { id: 4, type: 'resolved', text: 'AI resolved a password reset request', time: '2h ago', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { id: 5, type: 'system', text: 'Weekly analytics snapshot generated', time: '8h ago', color: 'text-blue-400', bg: 'bg-blue-500/10' },
];

const ACTIVITY_ICONS: Record<string, React.ReactNode> = {
  resolved: <CheckCircle2 className="h-3.5 w-3.5" />,
  escalated: <AlertTriangle className="h-3.5 w-3.5" />,
  upload: <FileText className="h-3.5 w-3.5" />,
  system: <Activity className="h-3.5 w-3.5" />,
};

// ── AI health score ────────────────────────────────────────────
function AIHealthScore({ score }: { score: number }) {
  const color = score >= 80 ? '#10B981' : score >= 60 ? '#F59E0B' : '#F43F5E';
  const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : 'Needs Attention';
  const circumference = 2 * Math.PI * 36;
  const strokeDash = (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center py-4">
      <div className="relative">
        <svg width="88" height="88" className="-rotate-90">
          <circle cx="44" cy="44" r="36" fill="none" stroke="var(--border-default)" strokeWidth="6" />
          <circle
            cx="44" cy="44" r="36" fill="none" stroke={color} strokeWidth="6"
            strokeDasharray={`${strokeDash} ${circumference}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 1s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[22px] font-bold text-text-primary leading-none">{score}</span>
          <span className="text-[9px] text-text-tertiary font-medium">/100</span>
        </div>
      </div>
      <p className="mt-2 text-[13px] font-semibold" style={{ color }}>{label}</p>
      <p className="text-[11px] text-text-tertiary mt-0.5">AI Health Score</p>
    </div>
  );
}

// ── Main Page Component ────────────────────────────────────────
export default function DashboardPage() {
  const { currentWorkspaceId, user, getCurrentWorkspace } = useAuthStore();
  const [stats, setStats] = useState(DEMO_STATS);
  const [conversations, setConversations] = useState(DEMO_CONVS);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const workspace = getCurrentWorkspace();

  useEffect(() => {
    if (!currentWorkspaceId) return;
    Promise.all([
      apiClient.get(`/workspaces/${currentWorkspaceId}/analytics`),
      apiClient.get(`/workspaces/${currentWorkspaceId}/conversations`, { params: { limit: 5 } }),
    ])
      .then(([analyticsResp, convsResp]) => {
        const summary = analyticsResp.data.data?.summary;
        const convs = convsResp.data.data || [];
        if (summary) {
          setStats({
            totalConversations: summary.totalConversations || DEMO_STATS.totalConversations,
            resolutionRate: summary.resolutionRate || DEMO_STATS.resolutionRate,
            avgResponseTimeMs: summary.avgResponseTimeMs || DEMO_STATS.avgResponseTimeMs,
            escalations: convs.filter((c: { status: string }) => c.status === 'ESCALATED').length || DEMO_STATS.escalations,
          });
        }
        if (convs.length > 0) setConversations(convs.slice(0, 5));
      })
      .catch(() => {}) // keep demo data
      .finally(() => setIsLoading(false));
  }, [currentWorkspaceId]);

  // simulate loading
  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="page-content space-y-6 p-6 lg:p-8 max-w-[1400px]">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-text-primary">
            {greeting}, {firstName} 👋
          </h1>
          <p className="mt-1 text-[13px] text-text-secondary">
            Here's what's happening with <span className="text-text-primary font-medium">{workspace?.name || 'your workspace'}</span> today
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => router.push('/dashboard/knowledge-base/upload')}
            className="gap-1.5"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload Docs
          </Button>
          <Button
            size="sm"
            onClick={() => router.push('/dashboard/chatbot')}
            className="gap-1.5 shadow-lg shadow-accent-primary/20"
          >
            <Bot className="h-3.5 w-3.5" />
            Configure Bot
          </Button>
        </div>
      </div>

      {/* ── Stats Row ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Total Conversations"
          value={stats.totalConversations.toLocaleString()}
          icon={MessageSquare}
          accent="indigo"
          trend={{ value: 12.5, direction: 'up' }}
          sparkline={genSparkline(14, 18, 6)}
        />
        <StatsCard
          label="AI Resolution Rate"
          value={`${stats.resolutionRate}%`}
          icon={CheckCircle2}
          accent="green"
          trend={{ value: 3.2, direction: 'up' }}
          sparkline={genSparkline(14, 78, 8)}
        />
        <StatsCard
          label="Avg Response Time"
          value={formatMs(stats.avgResponseTimeMs)}
          icon={Clock}
          accent="blue"
          trend={{ value: 8.1, direction: 'down', isGood: true }}
          sparkline={genSparkline(14, 1400, 300)}
        />
        <StatsCard
          label="Active Escalations"
          value={stats.escalations}
          icon={AlertTriangle}
          accent={stats.escalations > 5 ? 'rose' : 'amber'}
          trend={{ value: 1.0, direction: 'down', isGood: true }}
          sparkline={genSparkline(14, 3, 2)}
        />
      </div>

      {/* ── Main Content Grid ── */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* ── Left: Chart + Conversations (2/3) ── */}
        <div className="xl:col-span-2 space-y-6">

          {/* Conversations chart */}
          <div className="rounded-xl border border-border-default bg-bg-surface overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
              <div>
                <h2 className="text-[14px] font-semibold text-text-primary">Conversations Overview</h2>
                <p className="text-[12px] text-text-tertiary mt-0.5">Last 14 days</p>
              </div>
              <Link
                href="/dashboard/analytics"
                className="flex items-center gap-1 text-[12px] text-accent-primary hover:text-accent-primary-hover transition-colors"
              >
                Full analytics <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
            <div className="px-2 py-3">
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={CHART_DATA} margin={{ top: 5, right: 16, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="convGradMain" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="resolvedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }}
                    axisLine={false}
                    tickLine={false}
                    interval={2}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-default)',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: 'var(--text-primary)',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                    }}
                    cursor={{ stroke: 'var(--border-strong)', strokeWidth: 1 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="conversations"
                    stroke="#6366F1"
                    strokeWidth={2}
                    fill="url(#convGradMain)"
                    name="Total"
                  />
                  <Area
                    type="monotone"
                    dataKey="resolved"
                    stroke="#10B981"
                    strokeWidth={2}
                    fill="url(#resolvedGrad)"
                    name="Resolved"
                  />
                </AreaChart>
              </ResponsiveContainer>
              {/* Legend */}
              <div className="flex items-center gap-4 px-4 pb-1">
                <div className="flex items-center gap-1.5 text-[11px] text-text-tertiary">
                  <div className="h-2 w-2 rounded-full bg-indigo-500" />
                  Total
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-text-tertiary">
                  <div className="h-2 w-2 rounded-full bg-emerald-500" />
                  Resolved
                </div>
              </div>
            </div>
          </div>

          {/* Recent conversations table */}
          <div className="rounded-xl border border-border-default bg-bg-surface overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
              <div>
                <h2 className="text-[14px] font-semibold text-text-primary">Recent Conversations</h2>
                <p className="text-[12px] text-text-tertiary mt-0.5">{conversations.length} most recent</p>
              </div>
              <Link
                href="/dashboard/conversations"
                className="flex items-center gap-1 text-[12px] text-accent-primary hover:text-accent-primary-hover transition-colors"
              >
                View all <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div>
              {conversations.map((conv, i) => (
                <Link
                  key={conv.id}
                  href={`/dashboard/conversations/${conv.id}`}
                  className="stagger-item flex items-center gap-3 px-5 py-3.5 border-b border-border-subtle/60 last:border-0 hover:bg-bg-surface-hover transition-colors group"
                  style={{ animationDelay: `${i * 40 + 200}ms` }}
                >
                  {/* Visitor avatar */}
                  <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-slate-700 to-slate-600 flex items-center justify-center text-[11px] font-semibold text-slate-300">
                    {conv.visitorId.replace('visitor_', '').slice(0, 2).toUpperCase()}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-medium text-text-primary">{conv.visitorId}</span>
                      <StatusBadge status={conv.status} />
                    </div>
                    <p className="text-[12px] text-text-tertiary truncate mt-0.5">
                      {truncate(conv.messages?.[0]?.content || '—', 65)}
                    </p>
                  </div>

                  <div className="shrink-0 flex flex-col items-end gap-1">
                    <span className="text-[11px] text-text-tertiary">{formatRelativeTime(conv.updatedAt)}</span>
                    <span className="text-[10px] text-text-tertiary/70">{conv._count.messages} msgs</span>
                  </div>

                  <ChevronRight className="h-4 w-4 text-text-tertiary opacity-0 group-hover:opacity-100 transition-opacity shrink-0 -mr-1" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right panel (1/3) ── */}
        <div className="space-y-6">

          {/* AI Health Score */}
          <div className="rounded-xl border border-border-default bg-bg-surface overflow-hidden">
            <div className="px-5 py-4 border-b border-border-subtle">
              <h2 className="text-[14px] font-semibold text-text-primary">AI Performance</h2>
            </div>
            <AIHealthScore score={Math.round(stats.resolutionRate * 0.9 + 8)} />
            <div className="grid grid-cols-2 divide-x divide-border-subtle border-t border-border-subtle text-center">
              <div className="p-3">
                <p className="text-[18px] font-bold text-emerald-400">{stats.resolutionRate}%</p>
                <p className="text-[10px] text-text-tertiary mt-0.5">Resolution Rate</p>
              </div>
              <div className="p-3">
                <p className="text-[18px] font-bold text-indigo-400">78%</p>
                <p className="text-[10px] text-text-tertiary mt-0.5">Avg Confidence</p>
              </div>
            </div>
          </div>

          {/* Activity feed */}
          <div className="rounded-xl border border-border-default bg-bg-surface overflow-hidden">
            <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-text-primary">Live Activity</h2>
              <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Live
              </span>
            </div>
            <div className="p-3 space-y-1">
              {ACTIVITY.map((item, i) => (
                <div
                  key={item.id}
                  className="stagger-item flex items-start gap-2.5 rounded-lg p-2 hover:bg-bg-surface-hover transition-colors"
                  style={{ animationDelay: `${i * 60 + 400}ms` }}
                >
                  <div className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-full mt-0.5', item.bg, item.color)}>
                    {ACTIVITY_ICONS[item.type]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] text-text-primary leading-snug">{item.text}</p>
                    <p className="text-[11px] text-text-tertiary mt-0.5">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          <div className="rounded-xl border border-border-default bg-bg-surface overflow-hidden">
            <div className="px-5 py-4 border-b border-border-subtle">
              <h2 className="text-[14px] font-semibold text-text-primary">Quick Actions</h2>
            </div>
            <div className="p-3 space-y-1">
              {[
                { icon: <Upload className="h-4 w-4" />, label: 'Upload Document', href: '/dashboard/knowledge-base/upload', accent: 'text-indigo-400', bg: 'bg-indigo-500/10' },
                { icon: <BarChart3 className="h-4 w-4" />, label: 'View Analytics', href: '/dashboard/analytics', accent: 'text-blue-400', bg: 'bg-blue-500/10' },
                { icon: <AlertTriangle className="h-4 w-4" />, label: 'Escalation Queue', href: '/dashboard/escalations', accent: 'text-amber-400', bg: 'bg-amber-500/10' },
                { icon: <Zap className="h-4 w-4" />, label: 'Configure Chatbot', href: '/dashboard/chatbot', accent: 'text-purple-400', bg: 'bg-purple-500/10' },
              ].map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] text-text-secondary hover:bg-bg-surface-hover hover:text-text-primary transition-colors group"
                >
                  <div className={cn('h-7 w-7 flex items-center justify-center rounded-lg shrink-0', action.bg, action.accent)}>
                    {action.icon}
                  </div>
                  {action.label}
                  <ChevronRight className="h-3.5 w-3.5 ml-auto text-text-tertiary opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
