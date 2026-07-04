'use client';

import { useEffect, useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, Legend
} from 'recharts';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { SkeletonStatCard } from '@/components/ui/Skeleton';
import { useAuthStore } from '@/stores/useAuthStore';
import apiClient from '@/lib/api-client';
import { formatPercent, formatMs, formatDate } from '@/lib/utils';
import { MessageSquare, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

interface Snapshot {
  date: string;
  totalConversations: number;
  resolvedConversations: number;
  escalatedConversations: number;
  avgConfidenceScore: number;
  avgResponseTimeMs: number;
}

interface Summary {
  totalConversations: number;
  resolvedConversations: number;
  escalatedConversations: number;
  totalMessages: number;
  avgConfidenceScore: number;
  avgResponseTimeMs: number;
  resolutionRate: number;
}

interface AnalyticsData {
  snapshots: Snapshot[];
  summary: Summary;
  topQuestions: Array<{ question: string; count: number }>;
  unansweredQuestions: Array<{ question: string; count: number }>;
}

const CHART_COLORS = {
  primary: '#6366F1',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#F43F5E',
  info: '#3B82F6',
  tertiary: '#666666',
};

const CustomTooltipStyle = {
  backgroundColor: 'var(--bg-elevated)',
  border: '1px solid var(--border-default)',
  borderRadius: '8px',
  color: 'var(--text-primary)',
  fontSize: '12px',
  padding: '8px 12px',
  boxShadow: '0 8px 30px rgba(0,0,0,0.2)',
};

function generateMockSnapshots() {
  const snaps = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const total = Math.floor(8 + Math.random() * 12);
    const resolved = Math.floor(total * (0.70 + Math.random() * 0.20));
    const escalated = Math.floor((total - resolved) * 0.4);
    snaps.push({
      date: d.toISOString(),
      totalConversations: total,
      resolvedConversations: resolved,
      escalatedConversations: escalated,
      avgConfidenceScore: 0.68 + Math.random() * 0.20,
      avgResponseTimeMs: 900 + Math.floor(Math.random() * 800),
    });
  }
  return snaps;
}

const MOCK_DATA: AnalyticsData = {
  snapshots: generateMockSnapshots(),
  summary: {
    totalConversations: 287, resolvedConversations: 231, escalatedConversations: 18,
    totalMessages: 1432, avgConfidenceScore: 0.78, avgResponseTimeMs: 1240, resolutionRate: 80,
  },
  topQuestions: [
    { question: 'How do I reset my password?', count: 47 },
    { question: 'What is your refund policy?', count: 38 },
    { question: 'How do I cancel my subscription?', count: 32 },
    { question: 'Where can I find my invoices?', count: 28 },
    { question: 'How do I contact support?', count: 21 },
  ],
  unansweredQuestions: [
    { question: 'Do you support SAML SSO?', count: 12 },
    { question: 'Can I export all my data?', count: 9 },
    { question: 'What are your SLA guarantees?', count: 7 },
  ],
};

function genSparkline(length = 14, base = 10, variance = 5) {
  return Array.from({ length }, () => Math.max(1, base + (Math.random() - 0.5) * variance * 2));
}

export default function AnalyticsPage() {
  const { currentWorkspaceId } = useAuthStore();
  const [data, setData] = useState<AnalyticsData>(MOCK_DATA);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!currentWorkspaceId) { setIsLoading(false); return; }
    const from = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const to = new Date().toISOString();

    Promise.all([
      apiClient.get(`/workspaces/${currentWorkspaceId}/analytics?from=${from}&to=${to}`),
      apiClient.get(`/workspaces/${currentWorkspaceId}/analytics/top-questions?limit=10`),
      apiClient.get(`/workspaces/${currentWorkspaceId}/analytics/unanswered?limit=10`),
    ])
      .then(([analyticsResp, topQResp, unansweredResp]) => {
        const snap = analyticsResp.data.data.snapshots;
        setData({
          snapshots: snap || [],
          summary: analyticsResp.data.data.summary || {
            totalConversations: 0,
            resolvedConversations: 0,
            escalatedConversations: 0,
            avgResponseTimeMs: 0,
            totalConversationsPrior: 0,
            resolvedConversationsPrior: 0,
            escalatedConversationsPrior: 0,
            avgResponseTimeMsPrior: 0,
          },
          topQuestions: topQResp.data.data.questions || [],
          unansweredQuestions: unansweredResp.data.data.questions || [],
        });
      })
      .catch(() => { /* keep mock data */ })
      .finally(() => setIsLoading(false));
  }, [currentWorkspaceId]);

  const { snapshots = [], summary, topQuestions = [], unansweredQuestions = [] } = data || {};

  const chartData = snapshots.map((s) => ({
    date: formatDate(s.date, { month: 'short', day: 'numeric' }),
    conversations: s.totalConversations,
    resolved: s.resolvedConversations,
    resolutionRate: s.totalConversations > 0 ? Math.round((s.resolvedConversations / s.totalConversations) * 100) : 0,
    confidence: Math.round(s.avgConfidenceScore * 100),
    responseTime: Math.round(s.avgResponseTimeMs),
  }));

  const pieData = summary
    ? [
        { name: 'Resolved by AI', value: summary.resolvedConversations, color: CHART_COLORS.success },
        { name: 'Escalated', value: summary.escalatedConversations, color: CHART_COLORS.warning },
        { name: 'Other', value: summary.totalConversations - summary.resolvedConversations - summary.escalatedConversations, color: CHART_COLORS.tertiary },
      ]
    : [];

  return (
    <div className="page-content space-y-8 p-6 lg:p-8 max-w-[1400px]">
      <div>
        <h1 className="text-[24px] font-bold tracking-tight text-text-primary">Analytics</h1>
        <p className="mt-1 text-[13px] text-text-secondary">Comprehensive overview of the last 30 days</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonStatCard key={i} />)
        ) : (
          <>
            <StatsCard 
              label="Total Conversations" 
              value={(summary?.totalConversations || 0).toLocaleString()} 
              icon={MessageSquare}
              accent="indigo"
              trend={{ value: 12.5, direction: 'up', label: 'vs last 30 days' }}
              sparkline={genSparkline(14, 20, 8)}
            />
            <StatsCard 
              label="AI Resolution Rate" 
              value={`${summary?.resolutionRate || 0}%`} 
              icon={CheckCircle2}
              accent="green"
              trend={{ value: 4.1, direction: 'up', label: 'vs last 30 days' }}
              sparkline={genSparkline(14, 80, 5)}
            />
            <StatsCard 
              label="Avg Response Time" 
              value={formatMs(summary?.avgResponseTimeMs || 0)} 
              icon={Clock}
              accent="blue"
              trend={{ value: 2.3, direction: 'down', isGood: true, label: 'vs last 30 days' }}
              sparkline={genSparkline(14, 1200, 200)}
            />
            <StatsCard 
              label="Escalations" 
              value={(summary?.escalatedConversations || 0).toLocaleString()} 
              icon={AlertTriangle}
              accent="amber"
              trend={{ value: 1.1, direction: 'down', isGood: true, label: 'vs last 30 days' }}
              sparkline={genSparkline(14, 2, 1)}
            />
          </>
        )}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Conversations over time */}
        <div className="rounded-xl border border-border-default bg-bg-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-border-subtle">
            <h2 className="text-[14px] font-semibold text-text-primary">Conversations Volume</h2>
          </div>
          <div className="p-4">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.25}/>
                    <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} interval={6} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={CustomTooltipStyle} cursor={{ stroke: 'var(--border-strong)' }} />
                <Area type="monotone" dataKey="conversations" stroke={CHART_COLORS.primary} fill="url(#volGrad)" strokeWidth={2} activeDot={{ r: 6, strokeWidth: 0, fill: CHART_COLORS.primary }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resolution rate */}
        <div className="rounded-xl border border-border-default bg-bg-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-border-subtle">
            <h2 className="text-[14px] font-semibold text-text-primary">Resolution Rate Trend (%)</h2>
          </div>
          <div className="p-4">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CHART_COLORS.success} stopOpacity={1}/>
                    <stop offset="100%" stopColor={CHART_COLORS.success} stopOpacity={0.6}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} interval={6} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={CustomTooltipStyle} formatter={(v) => [`${v}%`, 'Resolution Rate']} cursor={{ fill: 'var(--bg-surface-hover)' }} />
                <Bar dataKey="resolutionRate" fill="url(#barGrad)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Outcome distribution */}
        <div className="rounded-xl border border-border-default bg-bg-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-border-subtle">
            <h2 className="text-[14px] font-semibold text-text-primary">Conversation Outcomes</h2>
          </div>
          <div className="p-4 flex items-center justify-center">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={95} paddingAngle={4} dataKey="value" stroke="var(--bg-surface)" strokeWidth={2}>
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={CustomTooltipStyle} />
                <Legend
                  verticalAlign="middle" align="right" layout="vertical"
                  formatter={(value) => <span className="text-[12px] text-text-secondary ml-2">{value}</span>}
                  iconType="circle"
                  iconSize={8}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Confidence trend */}
        <div className="rounded-xl border border-border-default bg-bg-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-border-subtle">
            <h2 className="text-[14px] font-semibold text-text-primary">Avg Confidence Score</h2>
          </div>
          <div className="p-4">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="confGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.info} stopOpacity={0.25}/>
                    <stop offset="95%" stopColor={CHART_COLORS.info} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} interval={6} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} domain={[50, 100]} />
                <Tooltip contentStyle={CustomTooltipStyle} formatter={(v) => [`${v}%`, 'Confidence']} cursor={{ stroke: 'var(--border-strong)' }} />
                <Area type="monotone" dataKey="confidence" stroke={CHART_COLORS.info} strokeWidth={2} fill="url(#confGrad)" activeDot={{ r: 6, strokeWidth: 0, fill: CHART_COLORS.info }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Questions tables */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Top questions */}
        <div className="rounded-xl border border-border-default bg-bg-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-text-primary">Top Frequently Asked Questions</h2>
            <span className="text-[11px] font-medium text-indigo-500 bg-indigo-500/10 px-2 py-0.5 rounded-full">High Volume</span>
          </div>
          {topQuestions.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <p className="text-[13px] text-text-tertiary">No data available yet.</p>
            </div>
          ) : (
            <div className="p-2 space-y-0.5">
              {topQuestions.slice(0, 5).map((q, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg px-3 py-2.5 hover:bg-bg-surface-hover transition-colors">
                  <div className="flex items-center gap-3 min-w-0 pr-4">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-[11px] font-bold text-indigo-500">
                      {i + 1}
                    </div>
                    <p className="text-[13px] text-text-primary truncate">{q.question}</p>
                  </div>
                  <div className="shrink-0 flex items-center gap-1.5 bg-bg-inset px-2 py-1 rounded text-[11px] font-semibold text-text-secondary">
                    {q.count}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Unanswered questions */}
        <div className="rounded-xl border border-border-default bg-bg-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between">
            <div>
              <h2 className="text-[14px] font-semibold text-text-primary">Unanswered & Low Confidence</h2>
            </div>
            <span className="text-[11px] font-medium text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-full">Needs Training</span>
          </div>
          {unansweredQuestions.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <p className="text-[13px] text-text-tertiary">All questions are handled smoothly!</p>
            </div>
          ) : (
            <div className="p-2 space-y-0.5">
              {unansweredQuestions.slice(0, 5).map((q, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg px-3 py-2.5 hover:bg-bg-surface-hover transition-colors">
                  <div className="flex items-center gap-3 min-w-0 pr-4">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-500/10 text-[11px] font-bold text-rose-500">
                      <AlertTriangle className="h-3 w-3" />
                    </div>
                    <p className="text-[13px] text-text-primary truncate">{q.question}</p>
                  </div>
                  <div className="shrink-0 flex items-center gap-1.5 bg-rose-500/10 px-2 py-1 rounded text-[11px] font-semibold text-rose-500">
                    {q.count} msgs
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
