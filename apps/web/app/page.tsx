'use client';

import Link from 'next/link';
import {
  Bot,
  Zap,
  Shield,
  BarChart3,
  Globe2,
  Users,
  MessageSquare,
  Upload,
  Settings2,
  ChevronRight,
  Star,
  ArrowRight,
  Check,
  Sparkles,
  Brain,
  Code2,
  Building2,
} from 'lucide-react';

// ── Hero Section ───────────────────────────────────────────────

function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Dot-grid bg */}
      <div className="absolute inset-0 dot-grid opacity-40" />
      {/* Radial glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(99,102,241,0.15), transparent 70%)',
        }}
      />

      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto pt-32 pb-24">
        {/* Pill badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-accent-primary/30 bg-accent-primary-subtle px-4 py-1.5 mb-8 text-small text-accent-primary font-medium">
          <Sparkles className="h-3.5 w-3.5" />
          Powered by GPT-4 + RAG · Now in open beta
        </div>

        <h1
          className="text-5xl sm:text-7xl font-bold leading-tight tracking-tight mb-6"
          style={{ letterSpacing: '-0.03em' }}
        >
          <span className="text-text-primary">Train an AI agent</span>
          <br />
          <span className="gradient-text">on your docs.</span>
          <br />
          <span className="text-text-primary">Deploy in 5 minutes.</span>
        </h1>

        <p className="text-body text-text-secondary max-w-2xl mx-auto mb-10 leading-relaxed">
          SupportAI lets you upload your knowledge base, configure an AI chatbot, and embed it
          on your website. Your customers get instant, accurate answers — 24/7. Low-confidence
          queries escalate automatically to your human team.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-lg bg-accent-primary px-6 py-3 text-small font-semibold text-white hover:bg-accent-primary-hover transition-all duration-200 hover:shadow-lg hover:shadow-accent-primary/30 hover:-translate-y-0.5"
          >
            Start for free <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg border border-border-default bg-bg-surface px-6 py-3 text-small font-semibold text-text-primary hover:bg-bg-surface-hover hover:border-border-strong transition-all duration-200"
          >
            View demo dashboard
          </Link>
        </div>

        {/* Social proof */}
        <div className="mt-14 flex flex-col items-center gap-3">
          <div className="flex -space-x-2">
            {['A', 'M', 'J', 'S', 'R'].map((l, i) => (
              <div
                key={i}
                className="h-8 w-8 rounded-full border-2 border-bg-root flex items-center justify-center text-xs font-bold text-white"
                style={{
                  background: `hsl(${230 + i * 30}, 70%, 55%)`,
                }}
              >
                {l}
              </div>
            ))}
          </div>
          <p className="text-small text-text-tertiary">
            <span className="text-text-secondary font-semibold">500+</span> teams already building with SupportAI
          </p>
          <div className="flex items-center gap-1 text-color-warning">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-current" />
            ))}
            <span className="ml-2 text-small text-text-secondary">4.9/5 from 120+ reviews</span>
          </div>
        </div>
      </div>

      {/* Gradient fade bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-bg-root to-transparent" />
    </section>
  );
}

// ── Features Section ───────────────────────────────────────────

const FEATURES = [
  {
    icon: <Brain className="h-6 w-6" />,
    title: 'RAG-Powered Intelligence',
    description:
      'Upload PDFs, docs, or URLs. Our pipeline chunks, embeds, and indexes your content. GPT-4 retrieves the most relevant context to craft accurate answers.',
    color: 'text-accent-primary bg-accent-primary-subtle',
  },
  {
    icon: <Zap className="h-6 w-6" />,
    title: 'Instant Escalation',
    description:
      'Set a confidence threshold. When the AI is unsure, it seamlessly hands off to a human agent with full conversation context — no dead ends.',
    color: 'text-color-warning bg-color-warning-subtle',
  },
  {
    icon: <Globe2 className="h-6 w-6" />,
    title: 'One-Line Embed',
    description:
      'Copy a single script tag and paste it on any website. The widget loads asynchronously in a Shadow DOM, with zero conflicts with your existing CSS.',
    color: 'text-color-info bg-color-info-subtle',
  },
  {
    icon: <BarChart3 className="h-6 w-6" />,
    title: 'Analytics Dashboard',
    description:
      'Track AI resolution rate, escalation trends, top questions, and confidence scores over time. Export reports for stakeholder review.',
    color: 'text-color-success bg-color-success-subtle',
  },
  {
    icon: <Shield className="h-6 w-6" />,
    title: 'Multi-Tenant Security',
    description:
      'Full workspace isolation with role-based access (Owner, Admin, Member). JWT auth, rate limiting, and encrypted data at rest.',
    color: 'text-accent-primary bg-accent-primary-subtle',
  },
  {
    icon: <Users className="h-6 w-6" />,
    title: 'Team Collaboration',
    description:
      'Invite team members, assign roles, and let agents respond to escalated conversations from a unified inbox — all in real time.',
    color: 'text-color-warning bg-color-warning-subtle',
  },
];

function Features() {
  return (
    <section className="py-24 px-6 max-w-6xl mx-auto">
      <div className="text-center mb-16">
        <p className="text-small font-semibold text-accent-primary mb-3 uppercase tracking-wider">
          Features
        </p>
        <h2 className="text-4xl font-bold text-text-primary tracking-tight mb-4">
          Everything you need to deploy AI support
        </h2>
        <p className="text-body text-text-secondary max-w-2xl mx-auto">
          From document ingestion to live chat — SupportAI handles the entire stack so you can
          focus on your product.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {FEATURES.map((f, i) => (
          <div
            key={f.title}
            className="stagger-item group rounded-xl border border-border-default bg-bg-surface p-6 hover:border-border-strong hover:bg-bg-surface-hover transition-all duration-200 hover:-translate-y-1"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className={`inline-flex rounded-lg p-2.5 mb-4 ${f.color}`}>
              {f.icon}
            </div>
            <h3 className="text-body font-semibold text-text-primary mb-2">{f.title}</h3>
            <p className="text-small text-text-secondary leading-relaxed">{f.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── How It Works ───────────────────────────────────────────────

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: <Upload className="h-7 w-7" />,
    title: 'Upload your knowledge base',
    description:
      'Drag in PDFs, paste documentation URLs, or type content directly. Our processing pipeline handles the rest — chunking, embedding, and indexing in minutes.',
  },
  {
    step: '02',
    icon: <Settings2 className="h-7 w-7" />,
    title: 'Configure your AI agent',
    description:
      'Name your chatbot, write a persona prompt, set your brand color, choose escalation thresholds, and preview the widget — all from a visual editor.',
  },
  {
    step: '03',
    icon: <Code2 className="h-7 w-7" />,
    title: 'Embed and go live',
    description:
      'Copy one script tag and paste it before your closing </body> tag. Your AI support agent is live on your site within seconds.',
  },
];

function HowItWorks() {
  return (
    <section className="py-24 px-6" style={{ background: 'var(--bg-surface)' }}>
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-small font-semibold text-accent-primary mb-3 uppercase tracking-wider">
            Process
          </p>
          <h2 className="text-4xl font-bold text-text-primary tracking-tight mb-4">
            From docs to live chatbot in 3 steps
          </h2>
        </div>

        <div className="relative">
          {/* Connector line */}
          <div className="hidden lg:block absolute top-12 left-[16.5%] right-[16.5%] h-px bg-gradient-to-r from-transparent via-border-strong to-transparent" />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((item, i) => (
              <div key={item.step} className="text-center relative">
                <div className="relative inline-flex mb-6">
                  <div className="h-20 w-20 rounded-2xl border border-border-default bg-bg-root flex items-center justify-center text-text-secondary">
                    {item.icon}
                  </div>
                  <div className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-accent-primary flex items-center justify-center">
                    <span className="text-micro font-bold text-white">{i + 1}</span>
                  </div>
                </div>
                <h3 className="text-body font-semibold text-text-primary mb-3">{item.title}</h3>
                <p className="text-small text-text-secondary leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Pricing ────────────────────────────────────────────────────

const PRICING_PLANS = [
  {
    name: 'Free',
    price: 0,
    description: 'Perfect for evaluating SupportAI',
    features: ['25 documents', '500 conversations/mo', '2 team members', 'Basic analytics'],
    cta: 'Get started free',
    highlight: false,
  },
  {
    name: 'Starter',
    price: 49,
    description: 'For growing startups',
    features: ['100 documents', '5,000 conversations/mo', '5 team members', 'Advanced analytics', 'Custom widget branding', 'Priority support'],
    cta: 'Start free trial',
    highlight: false,
  },
  {
    name: 'Pro',
    price: 149,
    description: 'For scaling businesses',
    features: ['Unlimited documents', 'Unlimited conversations', 'Unlimited team members', 'Full analytics suite', 'API access', 'Slack integration', 'Dedicated support'],
    cta: 'Start free trial',
    highlight: true,
    badge: 'Most Popular',
  },
  {
    name: 'Enterprise',
    price: null,
    description: 'For large organizations',
    features: ['Everything in Pro', 'SSO / SAML', 'On-premise option', 'Custom integrations', 'SLA guarantee', 'Dedicated CSM'],
    cta: 'Contact sales',
    highlight: false,
  },
];

function Pricing() {
  return (
    <section className="py-24 px-6 max-w-6xl mx-auto">
      <div className="text-center mb-16">
        <p className="text-small font-semibold text-accent-primary mb-3 uppercase tracking-wider">
          Pricing
        </p>
        <h2 className="text-4xl font-bold text-text-primary tracking-tight mb-4">
          Simple, transparent pricing
        </h2>
        <p className="text-body text-text-secondary">
          Start free. No credit card required. Upgrade when you need to scale.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {PRICING_PLANS.map((plan, i) => (
          <div
            key={plan.name}
            className={`stagger-item relative flex flex-col rounded-xl border p-6 ${
              plan.highlight
                ? 'border-accent-primary bg-accent-primary-subtle'
                : 'border-border-default bg-bg-surface hover:border-border-strong'
            } transition-all duration-200`}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            {(plan as any).badge && (
              <div className="absolute -top-px left-1/2 -translate-x-1/2">
                <span className="text-micro font-bold bg-accent-primary text-white px-4 py-0.5 rounded-b-lg">
                  {(plan as any).badge}
                </span>
              </div>
            )}

            <div className="mb-6">
              <h3 className="text-body font-bold text-text-primary">{plan.name}</h3>
              <p className="text-micro text-text-tertiary mt-1">{plan.description}</p>
              <div className="mt-4 flex items-baseline gap-1">
                {plan.price === null ? (
                  <span className="text-3xl font-bold text-text-primary">Custom</span>
                ) : (
                  <>
                    <span className="text-3xl font-bold text-text-primary">${plan.price}</span>
                    {plan.price > 0 && (
                      <span className="text-small text-text-tertiary">/mo</span>
                    )}
                  </>
                )}
              </div>
            </div>

            <ul className="space-y-2.5 flex-1 mb-6">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-small text-text-secondary">
                  <Check className="h-4 w-4 text-accent-primary shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>

            <Link
              href="/register"
              className={`text-center rounded-lg px-4 py-2.5 text-small font-semibold transition-all duration-200 ${
                plan.highlight
                  ? 'bg-accent-primary text-white hover:bg-accent-primary-hover hover:shadow-lg hover:shadow-accent-primary/30'
                  : 'border border-border-default text-text-primary hover:bg-bg-surface-hover hover:border-border-strong'
              }`}
            >
              {plan.cta}
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── Testimonials ───────────────────────────────────────────────

const TESTIMONIALS = [
  {
    quote:
      "SupportAI cut our support ticket volume by 68% in the first month. Our customers get instant answers and our team focuses on complex issues.",
    author: 'Sarah Kim',
    role: 'Head of Customer Success',
    company: 'Flowbase',
    initials: 'SK',
    color: 'hsl(250, 70%, 60%)',
  },
  {
    quote:
      "The setup took 10 minutes. We uploaded our docs, configured the widget, and embedded it. Works flawlessly. The analytics are a bonus.",
    author: 'Raj Patel',
    role: 'CTO',
    company: 'Buildify SaaS',
    initials: 'RP',
    color: 'hsl(170, 60%, 45%)',
  },
  {
    quote:
      "The escalation feature is exactly what we needed. When the AI can't help, it passes the conversation to our team with full context. No friction.",
    author: 'Emma Laurent',
    role: 'Support Lead',
    company: 'Capsule.dev',
    initials: 'EL',
    color: 'hsl(340, 70%, 55%)',
  },
];

function Testimonials() {
  return (
    <section className="py-24 px-6" style={{ background: 'var(--bg-surface)' }}>
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-small font-semibold text-accent-primary mb-3 uppercase tracking-wider">
            Testimonials
          </p>
          <h2 className="text-4xl font-bold text-text-primary tracking-tight">
            Trusted by fast-growing teams
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <div
              key={t.author}
              className="stagger-item rounded-xl border border-border-default bg-bg-root p-6 flex flex-col gap-4 hover:border-border-strong transition-colors"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex text-color-warning">
                {[...Array(5)].map((_, j) => (
                  <Star key={j} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <blockquote className="text-small text-text-secondary leading-relaxed flex-1">
                "{t.quote}"
              </blockquote>
              <div className="flex items-center gap-3 pt-2 border-t border-border-subtle">
                <div
                  className="h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                  style={{ background: t.color }}
                >
                  {t.initials}
                </div>
                <div>
                  <p className="text-small font-semibold text-text-primary">{t.author}</p>
                  <p className="text-micro text-text-tertiary">
                    {t.role} · {t.company}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── CTA Section ────────────────────────────────────────────────

function CTA() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <div className="relative rounded-2xl border border-accent-primary/30 bg-accent-primary-subtle p-12 overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 60% 80% at 50% 0%, rgba(99,102,241,0.2), transparent 70%)',
            }}
          />
          <div className="relative z-10">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-primary mb-6">
              <Bot className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-4xl font-bold text-text-primary tracking-tight mb-4">
              Ready to transform your support?
            </h2>
            <p className="text-body text-text-secondary mb-8">
              Join 500+ teams who've deployed AI support agents with SupportAI.
              Free plan available. No credit card required.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-accent-primary px-8 py-3.5 text-small font-semibold text-white hover:bg-accent-primary-hover hover:shadow-xl hover:shadow-accent-primary/40 hover:-translate-y-0.5 transition-all duration-200"
              >
                Start building for free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 text-small font-semibold text-text-secondary hover:text-text-primary transition-colors"
              >
                Explore the dashboard <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Footer ─────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="border-t border-border-default py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-sp-2">
            <div className="h-7 w-7 rounded-lg bg-accent-primary flex items-center justify-center">
              <Bot className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-text-primary">SupportAI</span>
          </div>
          <nav className="flex items-center gap-6 text-small text-text-tertiary">
            <a href="#" className="hover:text-text-primary transition-colors">Docs</a>
            <a href="#" className="hover:text-text-primary transition-colors">Blog</a>
            <a href="#" className="hover:text-text-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-text-primary transition-colors">Terms</a>
            <a href="mailto:hello@supportai.dev" className="hover:text-text-primary transition-colors">Contact</a>
          </nav>
          <p className="text-micro text-text-tertiary">
            © 2024 SupportAI. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

// ── Navbar ─────────────────────────────────────────────────────

function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border-default/50 backdrop-blur-xl"
      style={{ background: 'rgba(10,10,10,0.7)' }}>
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-accent-primary flex items-center justify-center shrink-0">
            <Bot className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-text-primary">SupportAI</span>
        </div>

        <div className="hidden md:flex items-center gap-6 text-small text-text-secondary">
          <a href="#features" className="hover:text-text-primary transition-colors">Features</a>
          <a href="#pricing" className="hover:text-text-primary transition-colors">Pricing</a>
          <a href="#" className="hover:text-text-primary transition-colors">Docs</a>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-small text-text-secondary hover:text-text-primary transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent-primary px-4 py-2 text-small font-semibold text-white hover:bg-accent-primary-hover transition-colors"
          >
            Start free <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </nav>
  );
}

// ── Root Landing Page ──────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg-root">
      <Navbar />
      <Hero />
      <div id="features">
        <Features />
      </div>
      <HowItWorks />
      <div id="pricing">
        <Pricing />
      </div>
      <Testimonials />
      <CTA />
      <Footer />
    </div>
  );
}
