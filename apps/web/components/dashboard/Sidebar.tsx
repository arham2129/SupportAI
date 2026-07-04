'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  MessageSquare,
  BarChart3,
  AlertTriangle,
  Settings,
  Bot,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  LogOut,
  Sparkles,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toggleTheme, getTheme } from '@/lib/theme';
import { useAuthStore } from '@/stores/useAuthStore';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string | number;
  isNew?: boolean;
}

const mainNav: NavItem[] = [
  { label: 'Overview', href: '/dashboard', icon: <LayoutDashboard className="h-[17px] w-[17px]" /> },
  { label: 'Knowledge Base', href: '/dashboard/knowledge-base', icon: <BookOpen className="h-[17px] w-[17px]" /> },
  { label: 'Chatbot', href: '/dashboard/chatbot', icon: <Bot className="h-[17px] w-[17px]" /> },
  { label: 'Conversations', href: '/dashboard/conversations', icon: <MessageSquare className="h-[17px] w-[17px]" /> },
  { label: 'Escalations', href: '/dashboard/escalations', icon: <AlertTriangle className="h-[17px] w-[17px]" />, badge: '2' },
  { label: 'Analytics', href: '/dashboard/analytics', icon: <BarChart3 className="h-[17px] w-[17px]" /> },
];

const bottomNav: NavItem[] = [
  { label: 'Settings', href: '/dashboard/settings', icon: <Settings className="h-[17px] w-[17px]" /> },
];

interface SidebarNavItemProps extends NavItem {
  collapsed: boolean;
}

function SidebarNavItem({ label, href, icon, collapsed, badge, isNew }: SidebarNavItemProps) {
  const pathname = usePathname();
  const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));

  return (
    <Link
      href={href}
      title={collapsed ? label : undefined}
      className={cn(
        'group relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-all duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary',
        isActive
          ? 'bg-accent-primary/10 text-text-primary font-medium'
          : 'text-text-tertiary hover:bg-sidebar-item-hover hover:text-text-primary'
      )}
    >
      {/* Active indicator pill */}
      {isActive && (
        <div className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-accent-primary" />
      )}
      
      <span className={cn(
        'shrink-0 transition-colors',
        isActive ? 'text-accent-primary' : 'text-text-tertiary group-hover:text-text-secondary'
      )}>
        {icon}
      </span>
      
      {!collapsed && (
        <span className="flex-1 truncate">{label}</span>
      )}
      
      {!collapsed && badge && (
        <span className="ml-auto flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-rose-500/15 px-1.5 text-[10px] font-semibold text-rose-400">
          {badge}
        </span>
      )}
      
      {!collapsed && isNew && (
        <span className="ml-auto text-[9px] font-bold uppercase tracking-wider text-accent-primary bg-accent-primary/10 px-1.5 py-0.5 rounded-full">
          New
        </span>
      )}
    </Link>
  );
}

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setThemeState] = useState<'dark' | 'light'>('dark');
  const { user, getCurrentWorkspace, logout } = useAuthStore();
  const workspace = getCurrentWorkspace();

  useEffect(() => {
    setThemeState(getTheme());
  }, []);

  const handleThemeToggle = () => {
    const next = toggleTheme();
    setThemeState(next);
  };

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'U';

  const planBadge: Record<string, string> = {
    FREE: 'Free',
    STARTER: 'Starter',
    PRO: 'Pro',
    ENTERPRISE: 'Enterprise',
  };

  return (
    <aside
      className={cn(
        'flex h-screen flex-col border-r border-sidebar-border z-30',
        'sticky top-0 shrink-0',
        'transition-all duration-200 ease-out',
        collapsed ? 'w-[60px]' : 'w-[224px]'
      )}
      style={{ background: 'var(--sidebar-bg)' }}
    >
      {/* ── Logo ── */}
      <div
        className={cn(
          'flex h-[56px] items-center border-b border-sidebar-border px-3 gap-2.5',
          collapsed && 'justify-center'
        )}
      >
        <div className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent-primary shadow-lg shadow-accent-primary/30">
          <Bot className="h-4 w-4 text-white" />
          <div className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-sidebar-bg" />
        </div>
        {!collapsed && (
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-[13px] font-semibold leading-tight text-text-primary truncate">
              {workspace?.name || 'SupportAI'}
            </span>
            <span className="text-[10px] font-medium text-text-tertiary leading-tight flex items-center gap-1">
              <Zap className="h-2.5 w-2.5" />
              {planBadge[workspace?.plan || 'FREE'] || 'Free'} Plan
            </span>
          </div>
        )}
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden p-2 space-y-0.5">
        {!collapsed && (
          <p className="px-2.5 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-text-tertiary">
            Menu
          </p>
        )}
        {collapsed && <div className="h-3" />}

        {mainNav.map((item) => (
          <SidebarNavItem key={item.href} {...item} collapsed={collapsed} />
        ))}

        <div className="my-2 h-px bg-sidebar-border" />

        {!collapsed && (
          <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-text-tertiary">
            Account
          </p>
        )}

        {bottomNav.map((item) => (
          <SidebarNavItem key={item.href} {...item} collapsed={collapsed} />
        ))}
      </nav>

      {/* ── User footer ── */}
      <div className="border-t border-sidebar-border p-2 space-y-1">
        {/* Theme toggle */}
        <button
          onClick={handleThemeToggle}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className={cn(
            'flex h-8 w-full items-center gap-2.5 rounded-lg px-2.5 text-[13px] text-text-tertiary',
            'transition-colors hover:bg-sidebar-item-hover hover:text-text-primary',
            collapsed && 'justify-center'
          )}
        >
          {theme === 'dark'
            ? <Sun className="h-[16px] w-[16px] shrink-0" />
            : <Moon className="h-[16px] w-[16px] shrink-0" />
          }
          {!collapsed && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>

        {/* User row */}
        <div
          className={cn(
            'flex items-center gap-2.5 rounded-lg px-2.5 py-1.5',
            'hover:bg-sidebar-item-hover transition-colors',
            collapsed && 'justify-center'
          )}
        >
          <div className="relative shrink-0">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-[11px] font-bold text-white shadow-sm">
              {initials}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-1.5 ring-sidebar-bg" />
          </div>
          {!collapsed && (
            <>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[13px] font-medium leading-tight text-text-primary">
                  {user?.name || 'User'}
                </span>
                <span className="truncate text-[11px] text-text-tertiary leading-tight">
                  {user?.email || ''}
                </span>
              </div>
              <button
                onClick={logout}
                title="Sign out"
                className="shrink-0 rounded-md p-1 text-text-tertiary transition-colors hover:bg-error/10 hover:text-error"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── Collapse toggle ── */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className={cn(
          'absolute -right-3 top-[72px] flex h-6 w-6 items-center justify-center',
          'rounded-full border border-border-default bg-bg-surface text-text-tertiary shadow-md',
          'transition-transform duration-150 hover:text-text-primary hover:border-border-strong hover:scale-110',
          'z-40'
        )}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? (
          <ChevronRight className="h-3 w-3" />
        ) : (
          <ChevronLeft className="h-3 w-3" />
        )}
      </button>
    </aside>
  );
}
