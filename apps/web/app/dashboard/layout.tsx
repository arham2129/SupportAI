'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/dashboard/Sidebar';
import TopNav from '@/components/dashboard/TopNav';
import { ToastContainer } from '@/components/shared/Toast';
import { CommandMenu } from '@/components/dashboard/CommandMenu';
import { useAuthStore } from '@/stores/useAuthStore';
import { Bot } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { token, fetchMe, user } = useAuthStore();
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!token) {
      router.replace('/login');
      return;
    }
    if (!user) {
      fetchMe().then(() => setIsReady(true));
    } else {
      setIsReady(true);
    }
  }, [token, user, fetchMe, router]);

  if (!isReady || !token || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg-root">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-accent-primary flex items-center justify-center shadow-lg shadow-accent-primary/30 animate-pulse">
            <Bot className="h-7 w-7 text-white" />
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="h-1.5 w-24 rounded-full skeleton-shimmer" />
            <div className="h-1.5 w-16 rounded-full skeleton-shimmer" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-bg-root">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <TopNav />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
      <ToastContainer />
      <CommandMenu />
    </div>
  );
}
