import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circle' | 'rect';
  width?: string | number;
  height?: string | number;
}

export function Skeleton({ className, width, height, variant = 'rect' }: SkeletonProps) {
  return (
    <div
      className={cn(
        'skeleton-shimmer rounded',
        variant === 'circle' && 'rounded-full',
        variant === 'text' && 'rounded',
        className
      )}
      style={{ width, height }}
      aria-hidden
    />
  );
}

export function SkeletonStatCard() {
  return (
    <div className="rounded-md border border-border-default bg-bg-surface p-sp-4">
      <Skeleton className="mb-sp-2 h-3 w-24" />
      <Skeleton className="mb-sp-2 h-8 w-32" />
      <Skeleton className="h-3 w-16" />
    </div>
  );
}

export function SkeletonTableRow({ cols = 5 }: { cols?: number }) {
  const widths = ['40%', '20%', '15%', '15%', '10%'];
  return (
    <div className="flex h-11 items-center gap-sp-4 border-b border-border-subtle px-sp-4">
      {Array.from({ length: cols }).map((_, i) => (
        <Skeleton key={i} className="h-3" style={{ width: widths[i] || '15%' }} />
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div>
      {/* Header skeleton */}
      <div className="flex h-9 items-center gap-sp-4 border-b border-border-subtle px-sp-4">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-2.5" style={{ width: i === 0 ? '40%' : '15%' }} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonTableRow key={i} cols={cols} />
      ))}
    </div>
  );
}

export function SkeletonPage() {
  return (
    <div className="page-content space-y-sp-8">
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="mb-sp-2 h-7 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="grid grid-cols-4 gap-sp-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonStatCard key={i} />
        ))}
      </div>
      <div className="rounded-md border border-border-default bg-bg-surface">
        <SkeletonTable />
      </div>
    </div>
  );
}
