'use client';

import { TrendingUp, TrendingDown, LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  icon?: LucideIcon;
  trend?: {
    value: number;
    direction: 'up' | 'down';
    isGood?: boolean;
    label?: string;
  };
  accent?: 'indigo' | 'green' | 'amber' | 'blue' | 'rose';
  sparkline?: number[];
  className?: string;
}

const ACCENT_STYLES = {
  indigo: {
    icon: 'bg-indigo-500/10 text-indigo-400',
    glow: 'shadow-indigo-500/5',
    bar: '#6366F1',
    border: 'hover:border-indigo-500/30',
  },
  green: {
    icon: 'bg-emerald-500/10 text-emerald-400',
    glow: 'shadow-emerald-500/5',
    bar: '#10B981',
    border: 'hover:border-emerald-500/30',
  },
  amber: {
    icon: 'bg-amber-500/10 text-amber-400',
    glow: 'shadow-amber-500/5',
    bar: '#F59E0B',
    border: 'hover:border-amber-500/30',
  },
  blue: {
    icon: 'bg-blue-500/10 text-blue-400',
    glow: 'shadow-blue-500/5',
    bar: '#3B82F6',
    border: 'hover:border-blue-500/30',
  },
  rose: {
    icon: 'bg-rose-500/10 text-rose-400',
    glow: 'shadow-rose-500/5',
    bar: '#F43F5E',
    border: 'hover:border-rose-500/30',
  },
};

function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const width = 80;
  const height = 32;
  const padX = 2;
  const step = (width - padX * 2) / (data.length - 1);

  const points = data.map((v, i) => {
    const x = padX + i * step;
    const y = height - 4 - ((v - min) / range) * (height - 8);
    return `${x},${y}`;
  });

  const pathD = `M ${points.join(' L ')}`;
  const areaD = `M ${padX},${height - 2} L ${points.join(' L ')} L ${padX + (data.length - 1) * step},${height - 2} Z`;

  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id={`sg-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#sg-${color.replace('#', '')})`} />
      <path d={pathD} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Last point dot */}
      <circle
        cx={padX + (data.length - 1) * step}
        cy={height - 4 - ((data[data.length - 1] - min) / range) * (height - 8)}
        r="2.5"
        fill={color}
      />
    </svg>
  );
}

export function StatsCard({
  label,
  value,
  subValue,
  icon: Icon,
  trend,
  accent = 'indigo',
  sparkline,
  className,
}: StatsCardProps) {
  const styles = ACCENT_STYLES[accent];
  const trendIsPositive = trend
    ? trend.isGood !== undefined
      ? trend.isGood
      : trend.direction === 'up'
    : null;

  return (
    <div
      className={cn(
        'group relative rounded-xl border border-border-default bg-bg-surface p-5',
        'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg',
        styles.glow,
        styles.border,
        'overflow-hidden cursor-default stagger-item',
        className
      )}
    >
      {/* Subtle top glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `linear-gradient(90deg, transparent, ${styles.bar}60, transparent)` }}
      />

      <div className="flex items-start justify-between mb-3">
        {Icon && (
          <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg', styles.icon)}>
            <Icon className="h-4.5 w-4.5" strokeWidth={1.75} />
          </div>
        )}
        {sparkline && (
          <div className="ml-auto">
            <MiniSparkline data={sparkline} color={styles.bar} />
          </div>
        )}
      </div>

      <p className="text-[11px] font-medium uppercase tracking-widest text-text-tertiary mb-1">{label}</p>
      <p className="text-[28px] font-bold leading-none text-text-primary tracking-tight">{value}</p>

      {subValue && (
        <p className="mt-1 text-[12px] text-text-tertiary">{subValue}</p>
      )}

      {trend && (
        <div
          className={cn(
            'mt-3 flex items-center gap-1 text-[12px] font-medium',
            trendIsPositive ? 'text-emerald-400' : 'text-rose-400'
          )}
        >
          {trend.direction === 'up' ? (
            <TrendingUp className="h-3.5 w-3.5" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5" />
          )}
          <span>
            {trendIsPositive ? '+' : ''}{Math.abs(trend.value).toFixed(1)}%{' '}
            <span className="text-text-tertiary font-normal">{trend.label || 'vs last month'}</span>
          </span>
        </div>
      )}
    </div>
  );
}
