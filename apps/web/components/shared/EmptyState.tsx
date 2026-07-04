import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-sp-16 px-sp-4 text-center', className)}>
      {/* SVG line art illustration */}
      {icon ? (
        <div className="mb-sp-4 text-text-tertiary">{icon}</div>
      ) : (
        <div className="mb-sp-4 opacity-40">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="8" y="16" width="48" height="36" rx="4" stroke="currentColor" strokeWidth="1.5" fill="none"/>
            <path d="M8 24h48" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M20 32h24M20 38h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="14" cy="20" r="2" fill="currentColor"/>
            <circle cx="20" cy="20" r="2" fill="currentColor"/>
            <circle cx="26" cy="20" r="2" fill="currentColor"/>
          </svg>
        </div>
      )}
      <h3 className="text-title-3 text-text-primary mb-sp-2">{title}</h3>
      {description && (
        <p className="text-small text-text-secondary max-w-sm mb-sp-6">{description}</p>
      )}
      {action && (
        <Button onClick={action.onClick}>{action.label}</Button>
      )}
    </div>
  );
}
