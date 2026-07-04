import { cn } from '@/lib/utils';
import { type VariantProps, cva } from 'class-variance-authority';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-sp-3 text-micro font-semibold',
  {
    variants: {
      variant: {
        success: 'bg-success/10 text-success',
        warning: 'bg-warning/10 text-warning',
        error: 'bg-error/10 text-error',
        info: 'bg-info/10 text-info',
        neutral: 'bg-bg-surface-active text-text-secondary',
        accent: 'bg-accent-primary/10 text-accent-primary',
      },
      size: {
        default: 'h-[22px]',
        sm: 'h-5 text-[10px]',
      },
    },
    defaultVariants: {
      variant: 'neutral',
      size: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, size, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: 'success' | 'warning' | 'error' | 'info' | 'neutral' }> = {
    COMPLETED: { label: 'Completed', variant: 'success' },
    RESOLVED: { label: 'Resolved', variant: 'success' },
    ACTIVE: { label: 'Active', variant: 'success' },
    PROCESSING: { label: 'Processing', variant: 'warning' },
    PENDING: { label: 'Pending', variant: 'warning' },
    FAILED: { label: 'Failed', variant: 'error' },
    ESCALATED: { label: 'Escalated', variant: 'info' },
    CLOSED: { label: 'Closed', variant: 'neutral' },
    FREE: { label: 'Free', variant: 'neutral' },
    PRO: { label: 'Pro', variant: 'accent' },
    ENTERPRISE: { label: 'Enterprise', variant: 'info' },
  };

  const config = map[status] || { label: status, variant: 'neutral' as const };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
