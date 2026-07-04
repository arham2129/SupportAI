'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Bot } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ToastContainer, toast } from '@/components/shared/Toast';
import { useAuthStore } from '@/stores/useAuthStore';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const { register, isLoading } = useAuthStore();
  const router = useRouter();

  const validate = () => {
    const e: typeof errors = {};
    if (!name || name.length < 2) e.name = 'Name must be at least 2 characters';
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email';
    if (!password || password.length < 8) e.password = 'Password must be at least 8 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await register(email, name, password);
      router.push('/dashboard');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Registration failed';
      toast.error('Registration failed', msg);
    }
  };

  return (
    <div className="flex min-h-screen bg-bg-root">
      <div className="flex flex-1 flex-col items-center justify-center p-sp-6">
        <div className="w-full max-w-[360px]">
          <div className="flex items-center gap-sp-2 mb-sp-8">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-primary">
              <Bot className="h-5 w-5 text-white" />
            </div>
            <span className="text-title-3 text-text-primary">SupportAI</span>
          </div>

          <h1 className="text-title-2 text-text-primary mb-sp-1">Create account</h1>
          <p className="text-small text-text-secondary mb-sp-6">
            Start your 14-day free trial. No credit card required.
          </p>

          <form onSubmit={handleSubmit} className="space-y-sp-4" noValidate>
            <Input
              id="reg-name"
              label="Full Name"
              placeholder="Alex Morgan"
              value={name}
              onChange={(e) => { setName(e.target.value); setErrors({ ...errors, name: undefined }); }}
              error={errors.name}
              autoFocus
            />
            <Input
              id="reg-email"
              label="Work Email"
              type="email"
              placeholder="alex@company.com"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setErrors({ ...errors, email: undefined }); }}
              error={errors.email}
            />
            <Input
              id="reg-password"
              label="Password"
              type="password"
              placeholder="Min. 8 characters"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setErrors({ ...errors, password: undefined }); }}
              error={errors.password}
            />
            <Button type="submit" className="w-full" isLoading={isLoading}>
              Create Account
            </Button>
          </form>

          <p className="mt-sp-6 text-center text-small text-text-secondary">
            Already have an account?{' '}
            <Link href="/login" className="text-accent-primary hover:underline">
              Sign in
            </Link>
          </p>

          <p className="mt-sp-4 text-center text-micro text-text-tertiary">
            By creating an account, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
}
