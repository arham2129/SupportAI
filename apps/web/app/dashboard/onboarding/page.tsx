'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Upload,
  Link2,
  Bot,
  Code2,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  FileText,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { toast } from '@/components/shared/Toast';
import { useAuthStore } from '@/stores/useAuthStore';
import apiClient from '@/lib/api-client';
import { cn } from '@/lib/utils';

const STEPS = [
  { id: 1, title: 'Workspace', description: 'Name your workspace' },
  { id: 2, title: 'Knowledge', description: 'Upload your first document' },
  { id: 3, title: 'Configure', description: 'Set up your chatbot' },
  { id: 4, title: 'Install', description: 'Get your embed code' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { currentWorkspaceId } = useAuthStore();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // Step 1
  const [workspaceName, setWorkspaceName] = useState('');

  // Step 2
  const [docTab, setDocTab] = useState<'url' | 'text'>('url');
  const [docUrl, setDocUrl] = useState('');
  const [docContent, setDocContent] = useState('');
  const [docName, setDocName] = useState('');

  // Step 3
  const [botName, setBotName] = useState('AI Support Assistant');
  const [greeting, setGreeting] = useState("Hi! I'm here to help. What can I assist you with today?");
  const [botColor, setBotColor] = useState('#6366F1');

  const progress = ((step - 1) / (STEPS.length - 1)) * 100;

  const handleStep1 = async () => {
    if (!workspaceName.trim()) {
      toast.error('Please enter a workspace name');
      return;
    }
    setStep(2);
  };

  const handleStep2 = async () => {
    setIsLoading(true);
    try {
      if (docTab === 'url' && docUrl) {
        await apiClient.post(`/workspaces/${currentWorkspaceId}/documents/url`, {
          url: docUrl,
        });
      } else if (docTab === 'text' && docContent) {
        await apiClient.post(`/workspaces/${currentWorkspaceId}/documents/text`, {
          name: docName || 'Knowledge Base Content',
          content: docContent,
        });
      }
    } catch {
      // Demo mode — continue
    }
    setStep(3);
    setIsLoading(false);
  };

  const handleStep3 = async () => {
    setIsLoading(true);
    try {
      await apiClient.patch(`/workspaces/${currentWorkspaceId}/chatbot`, {
        name: botName,
        greetingMessage: greeting,
        primaryColor: botColor,
      });
    } catch {
      // Demo mode — continue
    }
    setStep(4);
    setIsLoading(false);
  };

  const handleFinish = () => {
    router.push('/dashboard');
  };

  const embedCode = `<script>
  window.supportAIConfig = { widgetKey: "your-widget-key" };
</script>
<script src="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/widget/embed.iife.js" async></script>`;

  return (
    <div className="min-h-screen bg-bg-root flex items-center justify-center p-sp-6">
      <div className="w-full max-w-lg">

        {/* Logo & Title */}
        <div className="text-center mb-sp-8">
          <div className="inline-flex items-center gap-sp-2 mb-sp-4">
            <div className="h-10 w-10 rounded-xl bg-accent-primary flex items-center justify-center">
              <Bot className="h-6 w-6 text-white" />
            </div>
            <span className="text-title-2 font-bold text-text-primary">SupportAI</span>
          </div>
          <h1 className="text-title-1 font-bold text-text-primary">
            Welcome! Let's get you set up
          </h1>
          <p className="mt-2 text-small text-text-secondary">
            You'll be live in about 5 minutes
          </p>
        </div>

        {/* Progress */}
        <div className="mb-sp-8">
          <div className="flex justify-between mb-sp-3">
            {STEPS.map((s) => (
              <div key={s.id} className="flex flex-col items-center gap-1">
                <div
                  className={cn(
                    'h-8 w-8 rounded-full flex items-center justify-center text-small font-semibold transition-all duration-300',
                    step > s.id
                      ? 'bg-color-success text-white'
                      : step === s.id
                      ? 'bg-accent-primary text-white'
                      : 'bg-bg-surface-active text-text-tertiary border border-border-default'
                  )}
                >
                  {step > s.id ? <CheckCircle className="h-4 w-4" /> : s.id}
                </div>
                <span
                  className={cn(
                    'text-micro font-medium',
                    step === s.id ? 'text-text-primary' : 'text-text-tertiary'
                  )}
                >
                  {s.title}
                </span>
              </div>
            ))}
          </div>
          <div className="relative h-1.5 bg-bg-surface-active rounded-full overflow-hidden">
            <div
              className="absolute h-full bg-accent-primary rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Step Card */}
        <div className="rounded-xl border border-border-default bg-bg-surface p-sp-6 shadow-lg">

          {/* ── Step 1: Workspace ── */}
          {step === 1 && (
            <div className="space-y-sp-5 animate-scale-in">
              <div>
                <h2 className="text-body font-semibold text-text-primary">
                  Name your workspace
                </h2>
                <p className="text-small text-text-secondary mt-1">
                  This is how your team will identify this project
                </p>
              </div>
              <Input
                label="Workspace Name"
                placeholder="e.g. Acme Corp Support"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleStep1()}
                autoFocus
              />
              <Button onClick={handleStep1} className="w-full gap-1.5">
                Continue <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}

          {/* ── Step 2: Add Knowledge ── */}
          {step === 2 && (
            <div className="space-y-sp-5 animate-scale-in">
              <div>
                <h2 className="text-body font-semibold text-text-primary">
                  Add your first document
                </h2>
                <p className="text-small text-text-secondary mt-1">
                  Your AI will learn from this content to answer customer questions
                </p>
              </div>

              <div className="flex gap-sp-2">
                <button
                  onClick={() => setDocTab('url')}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-sp-2 py-sp-2 rounded-md border text-small transition-colors',
                    docTab === 'url'
                      ? 'border-accent-primary bg-accent-primary-subtle text-accent-primary'
                      : 'border-border-default text-text-secondary hover:border-border-strong'
                  )}
                >
                  <Globe className="h-4 w-4" /> URL
                </button>
                <button
                  onClick={() => setDocTab('text')}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-sp-2 py-sp-2 rounded-md border text-small transition-colors',
                    docTab === 'text'
                      ? 'border-accent-primary bg-accent-primary-subtle text-accent-primary'
                      : 'border-border-default text-text-secondary hover:border-border-strong'
                  )}
                >
                  <FileText className="h-4 w-4" /> Paste Text
                </button>
              </div>

              {docTab === 'url' ? (
                <Input
                  label="Documentation URL"
                  placeholder="https://docs.yourcompany.com"
                  value={docUrl}
                  onChange={(e) => setDocUrl(e.target.value)}
                />
              ) : (
                <>
                  <Input
                    label="Document Name"
                    placeholder="Product FAQ"
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                  />
                  <Textarea
                    label="Content"
                    placeholder="Paste your FAQ, documentation, or help content here..."
                    value={docContent}
                    onChange={(e) => setDocContent(e.target.value)}
                    rows={5}
                  />
                </>
              )}

              <div className="flex gap-sp-3">
                <Button variant="ghost" onClick={() => setStep(1)} className="gap-1.5">
                  <ChevronLeft className="h-4 w-4" /> Back
                </Button>
                <Button
                  onClick={handleStep2}
                  isLoading={isLoading}
                  className="flex-1 gap-1.5"
                >
                  Add & Continue <ChevronRight className="h-4 w-4" />
                </Button>
                <Button variant="ghost" onClick={() => setStep(3)} className="text-text-tertiary">
                  Skip
                </Button>
              </div>
            </div>
          )}

          {/* ── Step 3: Configure Bot ── */}
          {step === 3 && (
            <div className="space-y-sp-5 animate-scale-in">
              <div>
                <h2 className="text-body font-semibold text-text-primary">
                  Configure your chatbot
                </h2>
                <p className="text-small text-text-secondary mt-1">
                  Personalize how your AI assistant introduces itself
                </p>
              </div>

              <Input
                label="Chatbot Name"
                placeholder="AI Support Assistant"
                value={botName}
                onChange={(e) => setBotName(e.target.value)}
              />
              <Textarea
                label="Greeting Message"
                value={greeting}
                onChange={(e) => setGreeting(e.target.value)}
                rows={3}
              />
              <div>
                <label className="block text-caption font-medium text-text-secondary mb-sp-2">
                  Brand Color
                </label>
                <div className="flex items-center gap-sp-3">
                  <input
                    type="color"
                    value={botColor}
                    onChange={(e) => setBotColor(e.target.value)}
                    className="h-9 w-16 rounded border border-border-default bg-bg-inset p-1 cursor-pointer"
                  />
                  <span className="text-small text-text-secondary font-mono">{botColor}</span>
                </div>
              </div>

              {/* Live Preview */}
              <div className="rounded-md border border-border-default bg-bg-inset p-sp-4">
                <p className="text-micro text-text-tertiary mb-sp-3 font-medium">PREVIEW</p>
                <div className="flex items-start gap-sp-2">
                  <div
                    className="h-7 w-7 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: botColor }}
                  >
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div className="bg-bg-surface rounded-lg px-sp-3 py-sp-2 text-small text-text-primary border border-border-default max-w-xs">
                    {greeting || 'Hi! How can I help?'}
                  </div>
                </div>
              </div>

              <div className="flex gap-sp-3">
                <Button variant="ghost" onClick={() => setStep(2)} className="gap-1.5">
                  <ChevronLeft className="h-4 w-4" /> Back
                </Button>
                <Button onClick={handleStep3} isLoading={isLoading} className="flex-1 gap-1.5">
                  Save & Continue <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* ── Step 4: Install ── */}
          {step === 4 && (
            <div className="space-y-sp-5 animate-scale-in">
              <div className="text-center">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-color-success-subtle mb-sp-3">
                  <CheckCircle className="h-8 w-8 text-color-success" />
                </div>
                <h2 className="text-body font-semibold text-text-primary">
                  You're all set!
                </h2>
                <p className="text-small text-text-secondary mt-1">
                  Add this snippet to your website to go live
                </p>
              </div>

              <div className="relative">
                <pre className="overflow-x-auto rounded-md bg-bg-inset border border-border-default p-sp-4 text-micro font-mono text-text-primary leading-relaxed">
                  {embedCode}
                </pre>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(embedCode);
                    toast.success('Copied to clipboard');
                  }}
                  className="absolute top-sp-2 right-sp-2 text-micro text-text-tertiary hover:text-text-primary px-2 py-1 rounded bg-bg-surface-active transition-colors"
                >
                  Copy
                </button>
              </div>

              <div className="flex gap-sp-3">
                <Button
                  variant="secondary"
                  onClick={() => router.push('/dashboard/chatbot')}
                  className="flex-1"
                >
                  <Code2 className="h-4 w-4 mr-1.5" />
                  More Install Options
                </Button>
                <Button onClick={handleFinish} className="flex-1">
                  Go to Dashboard
                </Button>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-micro text-text-tertiary mt-sp-5">
          Need help?{' '}
          <a href="#" className="text-accent-primary hover:underline">
            Contact support
          </a>
        </p>
      </div>
    </div>
  );
}
