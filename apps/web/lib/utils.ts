import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  });
}

export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = Date.now();
  const diff = now - d.getTime();

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatDate(d);
}

export function formatNumber(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return n.toLocaleString();
}

export function formatPercent(n: number, decimals = 1): string {
  return `${(n * 100).toFixed(decimals)}%`;
}

export function formatMs(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function generateVisitorId(): string {
  if (typeof window === 'undefined') return '';
  const stored = localStorage.getItem('supportai-visitor-id');
  if (stored) return stored;
  const id = `visitor-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  localStorage.setItem('supportai-visitor-id', id);
  return id;
}

export function getStatusColor(status: string): {
  bg: string;
  text: string;
} {
  switch (status) {
    case 'COMPLETED':
    case 'RESOLVED':
    case 'ACTIVE':
      return { bg: 'bg-success/10', text: 'text-success' };
    case 'PROCESSING':
    case 'PENDING':
      return { bg: 'bg-warning/10', text: 'text-warning' };
    case 'FAILED':
    case 'ERROR':
      return { bg: 'bg-error/10', text: 'text-error' };
    case 'ESCALATED':
      return { bg: 'bg-info/10', text: 'text-info' };
    default:
      return { bg: 'bg-bg-surface-active', text: 'text-text-secondary' };
  }
}
