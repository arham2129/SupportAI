'use client';

import { usePathname } from 'next/navigation';
import { ChevronRight, Bell, Search, Command, Settings, LogOut, Sun, Moon, CreditCard, Users, LayoutDashboard } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { toast } from '@/components/shared/Toast';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import Link from 'next/link';
import { getTheme, toggleTheme } from '@/lib/theme';
import { useState, useEffect } from 'react';

const BREADCRUMBS: Record<string, { label: string; parent?: string }> = {
  '/dashboard': { label: 'Overview' },
  '/dashboard/knowledge-base': { label: 'Knowledge Base' },
  '/dashboard/knowledge-base/upload': { label: 'Upload Document', parent: 'Knowledge Base' },
  '/dashboard/chatbot': { label: 'Chatbot' },
  '/dashboard/conversations': { label: 'Conversations' },
  '/dashboard/conversations/[id]': { label: 'Thread', parent: 'Conversations' },
  '/dashboard/analytics': { label: 'Analytics' },
  '/dashboard/escalations': { label: 'Escalations' },
  '/dashboard/settings': { label: 'Settings' },
  '/dashboard/settings/billing': { label: 'Billing', parent: 'Settings' },
  '/dashboard/settings/team': { label: 'Team', parent: 'Settings' },
  '/dashboard/onboarding': { label: 'Onboarding' },
};

function getBreadcrumb(pathname: string): { parent?: string; label: string } {
  if (BREADCRUMBS[pathname]) return BREADCRUMBS[pathname];
  // Handle dynamic routes
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length >= 3 && parts[2] !== undefined && parts[1] === 'conversations') {
    return { label: 'Thread', parent: 'Conversations' };
  }
  return { label: parts[parts.length - 1]?.replace(/-/g, ' ') || '' };
}

export default function TopNav() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const { parent, label } = getBreadcrumb(pathname);
  const [theme, setThemeState] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    setThemeState(getTheme());
  }, []);

  const handleThemeToggle = (e: Event) => {
    e.preventDefault();
    const next = toggleTheme();
    setThemeState(next);
  };

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'U';

  return (
    <header
      className="sticky top-0 z-40 flex h-[56px] shrink-0 items-center justify-between border-b border-border-default/60 px-6 gap-4"
      style={{
        background: 'var(--topnav-bg)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
      }}
    >
      {/* ── Breadcrumb ── */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 min-w-0">
        {parent && (
          <>
            <span className="text-[13px] text-text-tertiary truncate">{parent}</span>
            <ChevronRight className="h-3.5 w-3.5 text-text-tertiary/50 shrink-0" />
          </>
        )}
        <span className="text-[13px] font-semibold text-text-primary capitalize truncate">
          {label}
        </span>
      </nav>

      {/* ── Right controls ── */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Command search hint */}
        <button 
          onClick={() => window.dispatchEvent(new Event('open-command-palette'))}
          className="hidden md:flex items-center gap-2 rounded-lg border border-border-default/60 bg-bg-surface/60 px-3 py-1.5 text-[12px] text-text-tertiary transition-colors hover:border-border-strong hover:text-text-secondary"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Search</span>
          <kbd className="ml-1 flex items-center gap-0.5 rounded bg-bg-surface-active px-1.5 py-0.5 text-[10px] font-semibold text-text-primary">
            <Command className="h-2.5 w-2.5 outline-none" />K
          </kbd>
        </button>

        {/* Notifications */}
        <button
          onClick={() => toast.success('You are all caught up!')}
          className="relative flex h-8 w-8 items-center justify-center rounded-lg text-text-tertiary transition-colors hover:bg-bg-surface-hover hover:text-text-primary outline-none"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {/* Unread dot */}
          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-rose-500 ring-2 ring-bg-surface" />
        </button>

        {/* Avatar Dropdown Menu */}
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-[11px] font-bold text-white shadow-sm cursor-pointer ring-2 ring-transparent hover:ring-accent-primary/40 focus:ring-accent-primary/60 outline-none transition-all select-none ml-1 data-[state=open]:ring-accent-primary/60">
              {initials}
            </button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className="z-50 min-w-[220px] rounded-xl border border-border-default/80 bg-bg-surface/95 p-1.5 shadow-xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150 data-[side=bottom]:slide-in-from-top-2"
              sideOffset={8}
              align="end"
            >
              <div className="flex flex-col px-2 py-2.5 space-y-1 mb-1 border-b border-border-default/60">
                 <span className="text-[13px] font-semibold text-text-primary leading-none">{user?.name || 'Demo User'}</span>
                 <span className="text-[11px] text-text-tertiary font-medium">{user?.email || 'admin@supportai.dev'}</span>
              </div>

              <DropdownMenu.Item asChild>
                <Link href="/dashboard" className="flex items-center gap-2 px-2 py-2 text-[12px] font-medium text-text-secondary outline-none rounded-md cursor-pointer hover:bg-bg-surface-hover hover:text-text-primary focus:bg-bg-surface-hover focus:text-text-primary transition-colors">
                  <LayoutDashboard className="h-3.5 w-3.5 opacity-70" /> Dashboard
                </Link>
              </DropdownMenu.Item>
              <DropdownMenu.Item asChild>
                <Link href="/dashboard/settings" className="flex items-center gap-2 px-2 py-2 text-[12px] font-medium text-text-secondary outline-none rounded-md cursor-pointer hover:bg-bg-surface-hover hover:text-text-primary focus:bg-bg-surface-hover focus:text-text-primary transition-colors">
                  <Settings className="h-3.5 w-3.5 opacity-70" /> Settings
                </Link>
              </DropdownMenu.Item>

              <DropdownMenu.Separator className="h-px bg-border-default/60 my-1" />

              <DropdownMenu.Item 
                onSelect={handleThemeToggle}
                className="flex items-center justify-between px-2 py-2 text-[12px] font-medium text-text-secondary outline-none rounded-md cursor-pointer hover:bg-bg-surface-hover hover:text-text-primary focus:bg-bg-surface-hover focus:text-text-primary transition-colors"
              >
                <div className="flex items-center gap-2">
                  {theme === 'dark' ? <Sun className="h-3.5 w-3.5 opacity-70" /> : <Moon className="h-3.5 w-3.5 opacity-70" />}
                  Toggle Theme
                </div>
                <kbd className="text-[9px] text-text-tertiary bg-bg-surface-active px-1.5 py-0.5 rounded capitalize">{theme}</kbd>
              </DropdownMenu.Item>

              <DropdownMenu.Separator className="h-px bg-border-default/60 my-1" />

              <DropdownMenu.Item 
                onSelect={() => logout()}
                className="flex items-center gap-2 px-2 py-2 text-[12px] font-medium text-rose-500 outline-none rounded-md cursor-pointer hover:bg-rose-500/10 focus:bg-rose-500/10 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5 opacity-80" /> Log out
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}
