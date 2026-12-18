'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { toast } from '@/components/shared/Toast';
import { useAuthStore } from '@/stores/useAuthStore';
import apiClient from '@/lib/api-client';
import { Bot, Code2, Paintbrush, Settings2, Sparkles, Sliders, ExternalLink, ShieldCheck, Mail, Send } from 'lucide-react';

type Tab = 'settings' | 'appearance' | 'install';

interface ChatbotConfig {
  id: string;
  name: string;
  greetingMessage: string;
  persona: string;
  primaryColor: string;
  position: 'BOTTOM_RIGHT' | 'BOTTOM_LEFT';
  showBranding: boolean;
  confidenceThreshold: number;
  maxTokensPerResponse: number;
  enableEscalation: boolean;
  escalationMessage: string;
  widgetKey: string;
}

const MOCK_CONFIG: ChatbotConfig = {
  id: 'mock-1',
  name: 'SupportAI Agent',
  greetingMessage: 'Hi there! How can I help you today?',
  persona: 'You are a helpful customer support assistant for a SaaS company. Always be polite, concise, and provide actionable solutions.',
  primaryColor: '#6366F1',
  position: 'BOTTOM_RIGHT',
  showBranding: true,
  confidenceThreshold: 0.85,
  maxTokensPerResponse: 250,
  enableEscalation: true,
  escalationMessage: 'I understand this is frustrating. Let me transfer you to a human agent.',
  widgetKey: 'sk_test_widget_8f92a4bcdef71',
};

export default function ChatbotPage() {
  const { currentWorkspaceId } = useAuthStore();
  const [config, setConfig] = useState<ChatbotConfig | null>(MOCK_CONFIG);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [tab, setTab] = useState<Tab>('settings');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!currentWorkspaceId) return;
    apiClient
      .get(`/workspaces/${currentWorkspaceId}/chatbot`)
      .then((r) => setConfig(r.data.data || MOCK_CONFIG))
      .catch(() => setConfig(MOCK_CONFIG))
      .finally(() => setIsLoading(false));
  }, [currentWorkspaceId]);

  const handleSave = async () => {
    if (!currentWorkspaceId || !config) return;
    setIsSaving(true);
    try {
      const resp = await apiClient.patch(`/workspaces/${currentWorkspaceId}/chatbot`, config);
      setConfig(resp.data.data);
      toast.success('Configuration saved safely');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const embedCode = config
    ? `<script>
  window.supportAIConfig = { widgetKey: "${config.widgetKey}" };
</script>
<script src="${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/widget/embed.iife.js" async></script>`
    : '';

  const handleCopy = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const TABS: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
    { id: 'settings', label: 'Behavior', icon: <Settings2 className="h-4 w-4" /> },
    { id: 'appearance', label: 'Appearance', icon: <Paintbrush className="h-4 w-4" /> },
    { id: 'install', label: 'Installation', icon: <Code2 className="h-4 w-4" /> },
  ];

  if (isLoading) {
    return (
      <div className="page-content p-6 max-w-[1400px]">
        <div className="flex gap-8">
          <div className="flex-1 space-y-6">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-[400px] rounded-xl" />
          </div>
          <Skeleton className="w-[380px] h-[600px] rounded-xl hidden lg:block" />
        </div>
      </div>
    );
  }

  if (!config) return null;

  return (
    <div className="page-content p-6 lg:p-8 max-w-[1400px]">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-text-primary">Chatbot Studio</h1>
          <p className="mt-1 text-[13px] text-text-secondary">Train, customize, and deploy your AI agent</p>
        </div>
        <div className="flex items-center gap-3">
          {tab !== 'install' && (
            <Button onClick={handleSave} isLoading={isSaving} className="shadow-lg shadow-accent-primary/20 gap-2">
              <ShieldCheck className="h-4 w-4" />
              Save Configuration
            </Button>
          )}
        </div>
      </div>

      <div className="flex gap-8 items-start">
        {/* Left Column: Configuration Panels */}
        <div className="flex-1 rounded-xl border border-border-default bg-bg-surface overflow-hidden flex flex-col min-h-[600px]">
          {/* Tab Navigation */}
          <div className="flex px-2 pt-2 border-b border-border-default bg-bg-inset/50">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  'flex items-center gap-2 px-5 py-3 text-[13px] font-medium transition-all duration-200 border-b-2 outline-none group',
                  tab === t.id
                    ? 'border-accent-primary text-text-primary bg-bg-surface rounded-t-lg'
                    : 'border-transparent text-text-tertiary hover:text-text-primary hover:bg-bg-surface-hover rounded-t-lg'
                )}
              >
                <span className={cn('transition-colors', tab === t.id ? 'text-accent-primary' : 'text-text-tertiary group-hover:text-text-primary')}>
                  {t.icon}
                </span>
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-6 md:p-8 flex-1">
            {/* ── Behavior Settings ── */}
            {tab === 'settings' && (
              <div className="space-y-8 animate-fade-in">
                <div className="space-y-4">
                  <h3 className="text-[14px] font-semibold text-text-primary flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-accent-primary" />
                    Agent Identity
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Agent Name"
                      value={config.name}
                      onChange={(e) => setConfig({ ...config, name: e.target.value })}
                      placeholder="e.g. SupportAI"
                    />
                    <Input
                      label="Greeting Message"
                      value={config.greetingMessage}
                      onChange={(e) => setConfig({ ...config, greetingMessage: e.target.value })}
                      placeholder="Hi! How can I help?"
                    />
                  </div>
                  <Textarea
                    label="System Prompt (Persona)"
                    value={config.persona}
                    onChange={(e) => setConfig({ ...config, persona: e.target.value })}
                    rows={5}
                    placeholder="You are a helpful customer support assistant..."
                    className="font-mono text-[13px]"
                  />
                  <p className="text-[12px] text-text-tertiary -mt-2">
                    Define how the AI behaves, its tone, and any hard limits on what it can say.
                  </p>
                </div>

                <hr className="border-border-subtle" />

                <div className="space-y-4">
                  <h3 className="text-[14px] font-semibold text-text-primary flex items-center gap-2">
                    <Sliders className="h-4 w-4 text-accent-primary" />
                    Advanced Controls
                  </h3>
                  
                  <div className="bg-bg-inset rounded-lg p-5 border border-border-default space-y-6">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-[13px] font-medium text-text-primary">Confidence Routing Threshold</label>
                        <span className="text-[12px] font-mono font-bold text-accent-primary bg-accent-primary/10 px-2 py-0.5 rounded">
                          {Math.round(config.confidenceThreshold * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={config.confidenceThreshold}
                        onChange={(e) => setConfig({ ...config, confidenceThreshold: Number(e.target.value) })}
                        className="w-full h-1.5 bg-border-strong rounded-lg appearance-none cursor-pointer accent-accent-primary hover:accent-accent-primary-hover"
                      />
                      <p className="mt-2 text-[12px] text-text-tertiary">
                        If the AI is less confident than this threshold, it will halt and escalate using the fallback message.
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-border-subtle">
                      <div>
                        <p className="text-[13px] font-medium text-text-primary">Enable Human Escalation</p>
                        <p className="text-[12px] text-text-tertiary">Allow users to explicitly request a human agent</p>
                      </div>
                      <button
                        onClick={() => setConfig({ ...config, enableEscalation: !config.enableEscalation })}
                        className={cn(
                          'relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 focus:ring-offset-bg-surface',
                          config.enableEscalation ? 'bg-emerald-500' : 'bg-border-strong'
                        )}
                      >
                        <span className={cn(
                          'inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200',
                          config.enableEscalation ? 'translate-x-4' : 'translate-x-1'
                        )} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── Appearance Settings ── */}
            {tab === 'appearance' && (
              <div className="space-y-8 animate-fade-in">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <label className="block text-[13px] font-medium text-text-primary">Brand Color</label>
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <input
                          type="color"
                          value={config.primaryColor}
                          onChange={(e) => setConfig({ ...config, primaryColor: e.target.value })}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <div 
                          className="h-10 w-10 rounded-lg shadow-inner border border-border-default flex items-center justify-center ring-2 ring-offset-2 ring-offset-bg-surface ring-transparent focus-within:ring-accent-primary transition-all"
                          style={{ backgroundColor: config.primaryColor }}
                        ></div>
                      </div>
                      <Input
                        value={config.primaryColor}
                        onChange={(e) => setConfig({ ...config, primaryColor: e.target.value })}
                        placeholder="#6366F1"
                        className="flex-1 font-mono uppercase"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="block text-[13px] font-medium text-text-primary">Widget Placement</label>
                    <div className="flex gap-2">
                      {(['BOTTOM_LEFT', 'BOTTOM_RIGHT'] as const).map((pos) => (
                        <button
                          key={pos}
                          onClick={() => setConfig({ ...config, position: pos })}
                          className={cn(
                            'flex-1 flex flex-col items-center justify-center gap-2 rounded-lg border py-3 px-4 text-[12px] font-medium transition-all duration-200',
                            config.position === pos
                              ? 'border-accent-primary bg-accent-primary/10 text-accent-primary ring-1 ring-accent-primary'
                              : 'border-border-strong text-text-secondary hover:border-text-tertiary hover:bg-bg-surface-hover'
                          )}
                        >
                          <div className={cn("h-6 w-8 border-2 border-current rounded opacity-60 relative", pos === 'BOTTOM_RIGHT' ? 'border-b-accent-primary border-r-accent-primary' : 'border-b-accent-primary border-l-accent-primary')}>
                            <div className={cn("absolute bottom-0 h-2 w-2 bg-current rounded-sm", pos === 'BOTTOM_RIGHT' ? 'right-0' : 'left-0')} />
                          </div>
                          {pos === 'BOTTOM_RIGHT' ? 'Bottom Right' : 'Bottom Left'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-bg-inset rounded-lg p-5 border border-border-default">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[13px] font-medium text-text-primary">Powered by SupportAI Branding</p>
                      <p className="text-[12px] text-text-tertiary">Show the badge inside the widget context menu</p>
                    </div>
                    <button
                      onClick={() => setConfig({ ...config, showBranding: !config.showBranding })}
                      className={cn(
                        'relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 focus:ring-offset-bg-surface',
                        config.showBranding ? 'bg-accent-primary' : 'bg-border-strong'
                      )}
                    >
                      <span className={cn(
                        'inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200',
                        config.showBranding ? 'translate-x-4' : 'translate-x-1'
                      )} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── Installation ── */}
            {tab === 'install' && (
              <div className="space-y-6 animate-fade-in max-w-3xl">
                <div>
                  <h3 className="text-[16px] font-bold text-text-primary mb-2">Embed the Widget</h3>
                  <p className="text-[13px] text-text-secondary leading-relaxed">
                    Copy the JavaScript snippet below and paste it right before the closing <code className="bg-bg-inset px-1.5 py-0.5 rounded text-accent-primary font-mono text-[11px]">&lt;/body&gt;</code> tag of your website.
                  </p>
                </div>

                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-accent-primary/20 to-purple-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10" />
                  <div className="rounded-xl overflow-hidden border border-border-strong shadow-2xl">
                    <div className="bg-zinc-900 border-b border-zinc-800 px-4 py-2.5 flex items-center justify-between">
                      <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                        <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                        <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                      </div>
                      <span className="text-[11px] text-zinc-500 font-mono">embed.html</span>
                    </div>
                    <div className="relative bg-[#0d1117] p-5">
                      <pre className="text-[13px] leading-relaxed font-mono text-zinc-300 overflow-x-auto">
                        <span className="text-zinc-500">&lt;!-- SupportAI Widget --&gt;</span>{'\n'}
                        <span className="text-[#7ee787]">&lt;script&gt;</span>{'\n'}
                        {'  '}window<span className="text-[#8b949e]">.</span>supportAIConfig <span className="text-[#8b949e]">=</span> {'{'} widgetKey<span className="text-[#8b949e]">:</span> <span className="text-[#a5d6ff]">"{config.widgetKey}"</span> {'}'};{'\n'}
                        <span className="text-[#7ee787]">&lt;/script&gt;</span>{'\n'}
                        <span className="text-[#7ee787]">&lt;script</span> <span className="text-[#79c0ff]">src</span>=<span className="text-[#a5d6ff]">"{process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/widget/embed.iife.js"</span> <span className="text-[#79c0ff]">async</span><span className="text-[#7ee787]">&gt;&lt;/script&gt;</span>
                      </pre>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleCopy}
                        className={cn(
                          "absolute top-4 right-4 text-[11px] h-7 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700 transition-all",
                          copied && "bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/30"
                        )}
                      >
                        {copied ? 'Copied to Clipboard!' : 'Copy Snippet'}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-border-default bg-bg-inset p-4 flex items-center justify-between">
                   <div>
                     <p className="text-[12px] text-text-tertiary uppercase tracking-wider font-semibold mb-1">Direct API Widget Key</p>
                     <p className="text-[14px] font-mono font-medium text-text-primary">{config.widgetKey}</p>
                   </div>
                   <Button variant="ghost" size="sm" onClick={() => {
                     navigator.clipboard.writeText(config.widgetKey);
                     toast.success('Key copied');
                   }}>Copy Key</Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Live Interactive Preview */}
        <div className="hidden lg:flex w-[380px] shrink-0 flex-col items-center">
          <div className="sticky top-24 w-full">
            <h3 className="text-[12px] font-bold uppercase tracking-widest text-text-tertiary mb-4 flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
              </span>
              Live Preview
            </h3>

            {/* Simulated Desktop Window */}
            <div className="relative w-full h-[600px] rounded-2xl border border-border-strong bg-white shadow-2xl overflow-hidden flex flex-col justify-end">
              {/* Fake website background */}
              <div className="absolute inset-0 bg-slate-50 p-6 pointer-events-none">
                <div className="w-24 h-6 bg-slate-200 rounded mb-8" />
                <div className="w-full h-48 bg-slate-200 rounded-lg mb-4" />
                <div className="w-3/4 h-4 bg-slate-200 rounded mb-2" />
                <div className="w-1/2 h-4 bg-slate-200 rounded" />
              </div>

              {/* Chat Widget UI Preview */}
              <div className={cn(
                "relative z-10 w-[320px] mb-4 shadow-2xl rounded-2xl overflow-hidden border border-slate-200 bg-white flex flex-col transition-all duration-300 shadow-black/10",
                config.position === 'BOTTOM_RIGHT' ? 'self-end mr-4' : 'self-start ml-4'
              )}>
                {/* Header */}
                <div className="px-5 py-4 flex items-center gap-3 transition-colors" style={{ backgroundColor: config.primaryColor }}>
                  <div className="bg-white/20 p-2 rounded-lg text-white">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-[15px]">{config.name}</h3>
                    <p className="text-white/80 text-[12px] flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Replies instantly
                    </p>
                  </div>
                </div>

                {/* Messages Body */}
                <div className="h-[280px] bg-slate-50 p-4 space-y-4 overflow-y-auto">
                  <div className="flex gap-2">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1" style={{ backgroundColor: config.primaryColor }}>
                      <Bot className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="bg-white border border-slate-100 shadow-sm rounded-2xl rounded-tl-sm px-4 py-2.5 text-[13px] text-slate-700 max-w-[85%] leading-relaxed">
                      {config.greetingMessage || 'How can I help you?'}
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <div className="bg-slate-100 rounded-2xl rounded-tr-sm px-4 py-2.5 text-[13px] text-slate-700 max-w-[85%] leading-relaxed">
                      I have a question about pricing.
                    </div>
                  </div>
                </div>

                {/* Input Area */}
                <div className="border-t border-slate-100 p-3 bg-white">
                  <div className="relative">
                    <input 
                      disabled
                      placeholder="Type a message..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-full pl-4 pr-10 py-2.5 text-[13px] text-slate-500 focus:outline-none"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full" style={{ backgroundColor: config.primaryColor }}>
                      <Send className="w-3.5 h-3.5 text-white" />
                    </div>
                  </div>
                  {config.showBranding && (
                    <div className="mt-3 text-center flex items-center justify-center gap-1">
                      <span className="text-[10px] font-medium text-slate-400">Powered by</span>
                      <span className="text-[10px] font-bold text-slate-600">SupportAI</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Launcher Button Preview */}
              <div className={cn(
                "w-12 h-12 rounded-full shadow-xl flex items-center justify-center mb-6 z-10 transition-all",
                config.position === 'BOTTOM_RIGHT' ? 'self-end mr-6' : 'self-start ml-6'
              )} style={{ backgroundColor: config.primaryColor }}>
                 <Mail className="w-5 h-5 text-white" />
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
