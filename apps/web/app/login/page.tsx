'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Bot } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ToastContainer, toast } from '@/components/shared/Toast';
import { useAuthStore } from '@/stores/useAuthStore';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const { login, isLoading, token } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (token) router.replace('/dashboard');
  }, [token, router]);

  const validate = () => {
    const e: typeof errors = {};
    if (!email) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email';
    if (!password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Invalid credentials';
      toast.error('Login failed', msg);
    }
  };

  const handleDemoLogin = async () => {
    setEmail('alex@techflow.io');
    setPassword('demo123456');
    try {
      await login('alex@techflow.io', 'demo123456');
      router.push('/dashboard');
    } catch {
      toast.error('Demo login failed', 'Make sure the backend server is running');
    }
  };

  return (
    <div className="flex min-h-screen bg-bg-root">
      <div className="flex flex-1 flex-col items-center justify-center p-sp-6">
        <div className="w-full max-w-[360px]">
          {/* Logo */}
          <div className="flex items-center gap-sp-2 mb-sp-8">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-primary">
              <Bot className="h-5 w-5 text-white" />
            </div>
            <span className="text-title-3 text-text-primary">SupportAI</span>
          </div>

          <h1 className="text-title-2 text-text-primary mb-sp-1">Sign in</h1>
          <p className="text-small text-text-secondary mb-sp-6">
            Welcome back. Enter your credentials to continue.
          </p>

          <form onSubmit={handleSubmit} className="space-y-sp-4" noValidate>
            <Input
              id="login-email"
              label="Email"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setErrors({ ...errors, email: undefined }); }}
              error={errors.email}
              autoComplete="email"
              autoFocus
            />
            <Input
              id="login-password"
              label="Password"
              type="password"
              placeholder="Your password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setErrors({ ...errors, password: undefined }); }}
              error={errors.password}
              autoComplete="current-password"
            />
            <Button type="submit" className="w-full" isLoading={isLoading}>
              Sign In
            </Button>
          </form>

          {/* Divider */}
          <div className="my-sp-4 flex items-center gap-sp-3">
            <div className="flex-1 h-px bg-border-subtle" />
            <span className="text-micro text-text-tertiary">or</span>
            <div className="flex-1 h-px bg-border-subtle" />
          </div>

          {/* Demo login */}
          <Button variant="secondary" className="w-full" onClick={handleDemoLogin} isLoading={isLoading}>
            Sign in with Demo Account
          </Button>

          <p className="mt-sp-6 text-center text-small text-text-secondary">
            Don't have an account?{' '}
            <Link href="/register" className="text-accent-primary hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>

      {/* Right panel */}
      <div className="hidden lg:flex flex-1 items-center justify-center relative overflow-hidden bg-bg-surface border-l border-border-default">
        <div className="dot-grid absolute inset-0 opacity-40" />
        <div className="relative z-10 max-w-sm text-center p-sp-8">
          <p className="gradient-text text-display font-bold mb-sp-4">Train AI.</p>
          <p className="text-title-1 text-text-primary mb-sp-6">Deploy in 5 minutes.</p>
          <p className="text-small text-text-secondary">
            Upload your docs, configure your chatbot, and embed it with a single line of code.
          </p>
        </div>
      </div>

      <ToastContainer />
    </div>
  );
}
