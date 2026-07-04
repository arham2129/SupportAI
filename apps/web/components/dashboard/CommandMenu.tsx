'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import {
  Search,
  LayoutDashboard,
  BookOpen,
  Bot,
  MessageSquare,
  AlertTriangle,
  BarChart3,
  Settings,
  LogOut,
} from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { cn } from '@/lib/utils';

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { logout } = useAuthStore();

  useEffect(() => {
    // Adding the global event listener for window
    // so CommandMenu isn't restricted by focus
    if (typeof window === 'undefined') return;

    // Attach to the custom event triggered by TopNav button
    const handleCustomEvent = () => setOpen(true);
    window.addEventListener('open-command-palette', handleCustomEvent);

    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => {
      document.removeEventListener('keydown', down);
      window.removeEventListener('open-command-palette', handleCustomEvent);
    };
  }, []);

  const runCommand = (command: () => void) => {
    setOpen(false);
    command();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] sm:pt-[20vh] bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={() => setOpen(false)}
    >
      <div
        className={cn(
          "w-full max-w-xl mx-4 overflow-hidden rounded-xl border border-border-default/80 bg-bg-surface/95 shadow-2xl backdrop-blur-md",
          "animate-in zoom-in-95 duration-200"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <Command className="w-full flex flex-col h-full max-h-[60vh] md:max-h-[400px]">
          <div className="flex items-center border-b border-border-default px-4 relative">
            <Search className="h-4 w-4 text-text-tertiary shrink-0" />
            <Command.Input
              autoFocus
              className="flex h-12 w-full bg-transparent p-3 text-[14px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-0"
              placeholder="Search or jump to..."
            />
            <kbd className="hidden sm:flex items-center gap-0.5 rounded bg-bg-surface-active px-1.5 py-0.5 text-[10px] font-semibold text-text-tertiary absolute right-4">
              ESC
            </kbd>
          </div>
          <Command.List className="overflow-y-auto p-2 space-y-1">
            <Command.Empty className="py-6 text-center text-sm text-text-tertiary">
              No results found.
            </Command.Empty>

            <Command.Group heading="Navigation" className="text-[11px] font-semibold text-text-tertiary px-2 py-1">
              <Command.Item
                onSelect={() => runCommand(() => router.push('/dashboard'))}
                className="flex items-center gap-2 px-2 py-2 text-[13px] text-text-secondary rounded-md cursor-pointer aria-selected:bg-accent-primary/10 aria-selected:text-accent-primary transition-colors focus:outline-none"
              >
                <LayoutDashboard className="h-4 w-4 opacity-70" /> Overview
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/dashboard/knowledge-base'))}
                className="flex items-center gap-2 px-2 py-2 text-[13px] text-text-secondary rounded-md cursor-pointer aria-selected:bg-accent-primary/10 aria-selected:text-accent-primary transition-colors focus:outline-none"
              >
                <BookOpen className="h-4 w-4 opacity-70" /> Knowledge Base
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/dashboard/chatbot'))}
                className="flex items-center gap-2 px-2 py-2 text-[13px] text-text-secondary rounded-md cursor-pointer aria-selected:bg-accent-primary/10 aria-selected:text-accent-primary transition-colors focus:outline-none"
              >
                <Bot className="h-4 w-4 opacity-70" /> Chatbot Configuration
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/dashboard/conversations'))}
                className="flex items-center gap-2 px-2 py-2 text-[13px] text-text-secondary rounded-md cursor-pointer aria-selected:bg-accent-primary/10 aria-selected:text-accent-primary transition-colors focus:outline-none"
              >
                <MessageSquare className="h-4 w-4 opacity-70" /> Conversations Inbox
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Reporting" className="text-[11px] font-semibold text-text-tertiary px-2 py-1 mt-2">
              <Command.Item
                onSelect={() => runCommand(() => router.push('/dashboard/escalations'))}
                className="flex items-center gap-2 px-2 py-2 text-[13px] text-text-secondary rounded-md cursor-pointer aria-selected:bg-rose-500/10 aria-selected:text-rose-500 transition-colors focus:outline-none"
              >
                <AlertTriangle className="h-4 w-4 opacity-70" /> Action Required (Escalations)
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => router.push('/dashboard/analytics'))}
                className="flex items-center gap-2 px-2 py-2 text-[13px] text-text-secondary rounded-md cursor-pointer aria-selected:bg-accent-primary/10 aria-selected:text-accent-primary transition-colors focus:outline-none"
              >
                <BarChart3 className="h-4 w-4 opacity-70" /> Analytics & Reports
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Account" className="text-[11px] font-semibold text-text-tertiary px-2 py-1 mt-2">
              <Command.Item
                onSelect={() => runCommand(() => router.push('/dashboard/settings'))}
                className="flex items-center gap-2 px-2 py-2 text-[13px] text-text-secondary rounded-md cursor-pointer aria-selected:bg-accent-primary/10 aria-selected:text-accent-primary transition-colors focus:outline-none"
              >
                <Settings className="h-4 w-4 opacity-70" /> Settings
              </Command.Item>
              <Command.Item
                onSelect={() => runCommand(() => logout())}
                className="flex items-center gap-2 px-2 py-2 text-[13px] text-text-secondary rounded-md cursor-pointer aria-selected:bg-red-500/10 aria-selected:text-red-500 transition-colors focus:outline-none"
              >
                <LogOut className="h-4 w-4 opacity-70" /> Sign Out
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
