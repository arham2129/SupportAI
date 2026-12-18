import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEMO_WORKSPACE_SLUG = 'techflow-saas';

async function main() {
  if (process.env.NODE_ENV === 'production') throw new Error('Demo data is for local development only');
  console.log('🌱 Seeding demo data...');

  // ============================================================
  // USERS
  // ============================================================
  const passwordHash = await bcrypt.hash('demo123456', 12);

  const owner = await prisma.user.upsert({
    where: { email: 'alex@techflow.io' },
    update: {},
    create: {
      email: 'alex@techflow.io',
      name: 'Alex Morgan',
      passwordHash,
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex',
    },
  });

  const member1 = await prisma.user.upsert({
    where: { email: 'sarah@techflow.io' },
    update: {},
    create: {
      email: 'sarah@techflow.io',
      name: 'Sarah Chen',
      passwordHash,
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
    },
  });

  const member2 = await prisma.user.upsert({
    where: { email: 'marcus@techflow.io' },
    update: {},
    create: {
      email: 'marcus@techflow.io',
      name: 'Marcus Williams',
      passwordHash,
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marcus',
    },
  });

  console.log('✅ Users created');

  // ============================================================
  // WORKSPACE
  // ============================================================
  const workspace = await prisma.workspace.upsert({
    where: { slug: DEMO_WORKSPACE_SLUG },
    update: {},
    create: {
      name: 'TechFlow SaaS',
      slug: DEMO_WORKSPACE_SLUG,
      plan: 'PRO',
      messageCountThisMonth: 487,
      documentCountTotal: 6,
    },
  });

  // Members
  await prisma.workspaceMember.upsert({
    where: { userId_workspaceId: { userId: owner.id, workspaceId: workspace.id } },
    update: {},
    create: { userId: owner.id, workspaceId: workspace.id, role: 'OWNER' },
  });
  await prisma.workspaceMember.upsert({
    where: { userId_workspaceId: { userId: member1.id, workspaceId: workspace.id } },
    update: {},
    create: { userId: member1.id, workspaceId: workspace.id, role: 'ADMIN' },
  });
  await prisma.workspaceMember.upsert({
    where: { userId_workspaceId: { userId: member2.id, workspaceId: workspace.id } },
    update: {},
    create: { userId: member2.id, workspaceId: workspace.id, role: 'MEMBER' },
  });

  console.log('✅ Workspace + members created');

  // ============================================================
  // CHATBOT
  // ============================================================
  await prisma.chatbot.upsert({
    where: { workspaceId: workspace.id },
    update: {},
    create: {
      workspaceId: workspace.id,
      name: 'TechFlow Assistant',
      greetingMessage: "Hey there! I'm the TechFlow Assistant. Ask me anything about our platform, pricing, or getting started.",
      persona: "You are TechFlow's AI support assistant. You help users with questions about the TechFlow SaaS platform including pricing, features, setup, billing, and troubleshooting. Be concise, friendly, and helpful. If you can't answer something, offer to connect them with a human agent.",
      primaryColor: '#6366F1',
      position: 'BOTTOM_RIGHT',
      showBranding: false,
      confidenceThreshold: 0.65,
      maxTokensPerResponse: 500,
      enableEscalation: true,
      escalationMessage: "Let me connect you with a human agent who can help further.",
      widgetKey: 'demo-widget-key-techflow-2025',
    },
  });

  console.log('✅ Chatbot config created');

  // ============================================================
  // DOCUMENTS
  // ============================================================
  const documentsData = [
    {
      title: 'Getting Started Guide',
      sourceType: 'TEXT' as const,
      status: 'COMPLETED' as const,
      charCount: 2500,
      chunkCount: 8,
      rawText: `# Getting Started with TechFlow

Welcome to TechFlow! This guide will help you get up and running in minutes.

## Step 1: Create Your Account

Visit app.techflow.io and click "Start Free Trial". Enter your email, name, and a secure password. You'll receive a verification email — click the link to confirm your account.

## Step 2: Set Up Your Workspace

After logging in, you'll be prompted to create your first workspace. Enter your company or project name. This will be your central hub for managing all TechFlow features.

## Step 3: Connect Your Data Sources

TechFlow supports multiple data connection methods:
- **CSV Upload**: Upload files directly from your computer (up to 500MB)
- **API Integration**: Connect via our REST API using your API key
- **Database Connection**: Link PostgreSQL, MySQL, or MongoDB directly
- **Google Sheets**: Import data from your spreadsheets

## Step 4: Create Your First Dashboard

Click "New Dashboard" from the main navigation. Drag and drop widgets from the right panel. Choose from 20+ visualization types including line charts, bar graphs, pie charts, heatmaps, and more.

## Step 5: Share with Your Team

Invite team members by going to Settings > Team. Enter their email addresses and assign roles (Viewer, Editor, or Admin). Team members will receive an invitation email within minutes.

## Getting Help

If you run into any issues, our support team is available 24/7 via the chat widget. You can also email support@techflow.io or visit our documentation at docs.techflow.io.`,
    },
    {
      title: 'Pricing & Plans FAQ',
      sourceType: 'TEXT' as const,
      status: 'COMPLETED' as const,
      charCount: 1800,
      chunkCount: 5,
      rawText: `# TechFlow Pricing & Plans — Frequently Asked Questions

## What plans does TechFlow offer?

TechFlow offers three plans designed for teams of all sizes:

**Starter ($0/month)**: Perfect for individuals and small projects. Includes 1 workspace, up to 3 users, 10 dashboards, 5GB storage, and community support.

**Professional ($49/month)**: Ideal for growing teams. Includes unlimited workspaces, up to 20 users, unlimited dashboards, 100GB storage, priority support, and API access.

**Enterprise (Custom pricing)**: For large organizations. Includes unlimited everything, dedicated infrastructure, SSO/SAML, custom contracts, SLA guarantees, and a dedicated account manager.

## Can I change my plan at any time?

Yes! You can upgrade or downgrade your plan at any time from Settings > Billing. Upgrades take effect immediately. Downgrades take effect at the end of your current billing cycle.

## Is there a free trial?

Yes! All new accounts start with a 14-day free trial of our Professional plan. No credit card required. After the trial, you can continue with the Starter plan or choose a paid plan.

## What payment methods do you accept?

We accept all major credit cards (Visa, Mastercard, American Express, Discover) and ACH bank transfers for annual plans. Enterprise customers can also pay by invoice.

## Do you offer annual billing discounts?

Yes! Annual billing saves you 20% compared to monthly billing. For example, Professional plan is $39/month when billed annually (vs $49/month billed monthly).

## What happens to my data if I cancel?

Your data is retained for 90 days after cancellation. You can export all your data at any time from Settings > Export. After 90 days, data is permanently deleted per our data retention policy.`,
    },
    {
      title: 'API Documentation',
      sourceType: 'TEXT' as const,
      status: 'COMPLETED' as const,
      charCount: 4000,
      chunkCount: 12,
      rawText: `# TechFlow API Documentation

## Overview

The TechFlow API is a RESTful API that allows you to programmatically access and manage your TechFlow data. All API requests use HTTPS and return JSON responses.

**Base URL**: https://api.techflow.io/v2
**Authentication**: Bearer token (API key)

## Authentication

Include your API key in the Authorization header of every request:

\`\`\`
Authorization: Bearer YOUR_API_KEY
\`\`\`

You can generate API keys from Settings > API Keys. Each key can have scoped permissions (read-only, read-write, or admin).

## Rate Limits

API requests are rate-limited per API key:
- Starter plan: 100 requests/minute
- Professional plan: 1,000 requests/minute
- Enterprise plan: 10,000 requests/minute

Rate limit headers are included in every response:
- X-RateLimit-Limit: Your limit
- X-RateLimit-Remaining: Requests remaining in current window
- X-RateLimit-Reset: Unix timestamp when limit resets

## Data Sources API

### List Data Sources
GET /v2/datasources

Returns a paginated list of all data sources in your workspace.

### Create Data Source
POST /v2/datasources

Request body:
{
  "name": "My Database",
  "type": "postgresql",
  "connectionString": "postgresql://user:pass@host:5432/db"
}

### Sync Data Source
POST /v2/datasources/{id}/sync

Triggers an immediate sync of the specified data source.

## Dashboards API

### List Dashboards
GET /v2/dashboards

### Get Dashboard
GET /v2/dashboards/{id}

Returns dashboard metadata and widget configurations.

### Create Dashboard
POST /v2/dashboards

### Update Dashboard
PATCH /v2/dashboards/{id}

### Delete Dashboard
DELETE /v2/dashboards/{id}

Returns 204 No Content on success.

## Metrics API

### Query Metrics
POST /v2/metrics/query

Request body:
{
  "datasourceId": "ds_abc123",
  "query": "SELECT date, revenue FROM sales WHERE date >= '2025-01-01'",
  "format": "timeseries"
}

## Webhooks

TechFlow can send webhooks for events like new data syncs, alert triggers, and user actions. Configure webhooks from Settings > Webhooks.

Webhook payload format:
{
  "event": "datasource.sync.completed",
  "timestamp": "2025-01-15T10:30:00Z",
  "data": { ... }
}

## Error Codes

- 400: Bad Request — Invalid parameters
- 401: Unauthorized — Invalid or missing API key
- 403: Forbidden — Insufficient permissions
- 404: Not Found — Resource doesn't exist
- 429: Too Many Requests — Rate limit exceeded
- 500: Internal Server Error — Contact support`,
    },
    {
      title: 'Billing & Refund Policy',
      sourceType: 'TEXT' as const,
      status: 'COMPLETED' as const,
      charCount: 1500,
      chunkCount: 4,
      rawText: `# TechFlow Billing & Refund Policy

## Billing Cycles

TechFlow bills on a monthly or annual basis depending on your chosen billing frequency. Monthly billing renews on the same day each month. Annual billing renews once per year.

All charges appear on your credit card statement as "TECHFLOW INC".

## Invoices

Invoices are generated automatically at the start of each billing cycle and sent to your account's billing email. You can also download past invoices from Settings > Billing > Invoice History.

## Failed Payments

If a payment fails, we'll retry the charge 3 times over 7 days. If all retries fail, your account will be downgraded to the Starter plan. Your data remains intact — upgrade to restore access.

## Refund Policy

We offer a 30-day money-back guarantee for new subscribers. If you're not satisfied within the first 30 days, contact billing@techflow.io for a full refund.

After 30 days, we don't offer refunds for partial billing periods. However, you can cancel anytime and retain access until the end of your paid period.

## Cancellation

To cancel your subscription: Settings > Billing > Cancel Subscription. You'll retain access to your current plan until the end of the billing period. After cancellation, your account switches to the Starter plan.

## Plan Downgrades

Downgrades take effect at the end of your current billing cycle. If you exceed the limits of your new plan (e.g., too many users), you'll need to reduce usage before the downgrade takes effect.

## Taxes

Prices shown are exclusive of taxes. Depending on your location, applicable taxes (VAT, GST, sales tax) will be added at checkout. Tax calculation is based on your billing address.`,
    },
    {
      title: 'Troubleshooting Guide',
      sourceType: 'TEXT' as const,
      status: 'COMPLETED' as const,
      charCount: 3000,
      chunkCount: 9,
      rawText: `# TechFlow Troubleshooting Guide

## Data Not Syncing

**Symptom**: Your dashboard shows stale data or the last sync time is old.

**Solutions**:
1. Check connection status: Go to Data Sources and look for a red or yellow status indicator.
2. Verify credentials: Database passwords and API keys may have changed. Click "Test Connection" to verify.
3. Check firewall rules: Ensure TechFlow's IP ranges (34.100.0.0/16) are whitelisted in your firewall.
4. Force a manual sync: Click the "Sync Now" button on your data source.
5. Check the sync log: Click on your data source > View Logs for detailed error messages.

## Charts Not Loading

**Symptom**: Dashboard shows "Loading..." or blank charts indefinitely.

**Solutions**:
1. Hard refresh: Press Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac).
2. Clear browser cache: Go to browser settings and clear cached data.
3. Check query performance: Very large queries may timeout. Try adding date range filters.
4. Verify data source access: Ensure the data source is connected and synced.
5. Try a different browser: Test in Chrome, Firefox, or Edge to rule out browser-specific issues.

## Cannot Invite Team Members

**Symptom**: Invitation emails aren't being received.

**Solutions**:
1. Check spam folder: Invitation emails may be filtered as spam.
2. Verify email address: Double-check the email address for typos.
3. Check plan limits: Starter plan allows up to 3 users. Upgrade to Professional for more.
4. Resend invitation: Go to Settings > Team, find the pending invitation, and click "Resend".

## API Errors

**401 Unauthorized**: Your API key is invalid or expired. Generate a new key from Settings > API Keys.

**403 Forbidden**: Your API key doesn't have permission for this action. Check the key's scope settings.

**429 Too Many Requests**: You've hit the rate limit. Check the X-RateLimit-Reset header for when to retry.

**500 Internal Server Error**: This is on our end. Check status.techflow.io for any ongoing incidents. If none, contact support.

## Performance Issues

**Symptom**: Dashboard loads slowly or times out.

**Solutions**:
1. Optimize queries: Add WHERE clauses to reduce data volume.
2. Enable caching: Turn on query caching in Data Source settings (caches results for 5 minutes).
3. Reduce dashboard widgets: Too many widgets on one page can slow loading.
4. Contact support: For Enterprise customers, our team can help optimize your setup.

## Forgot Password

Go to the login page and click "Forgot Password". Enter your email address and you'll receive a reset link within 5 minutes. Check your spam folder if you don't see it.`,
    },
    {
      title: 'Product Roadmap Q1 2025',
      sourceType: 'TEXT' as const,
      status: 'COMPLETED' as const,
      charCount: 1000,
      chunkCount: 3,
      rawText: `# TechFlow Product Roadmap — Q1 2025

We're excited to share our product roadmap for Q1 2025. These are the features we're working on and planning to release in the coming months.

## January 2025 — Released

✅ **AI-Powered Insights**: Natural language query interface. Ask questions about your data in plain English and get instant answers.

✅ **Mobile App** (iOS & Android): View dashboards and receive alerts on your mobile device.

✅ **Advanced Alerting**: Multi-condition alerts with Slack, email, and PagerDuty integrations.

## February 2025 — Released

✅ **Custom Themes**: Brand your dashboards with your company colors and logo.

✅ **Export to PDF/PPT**: One-click export of dashboards for presentations and reports.

## March 2025 — In Progress

🚧 **Real-Time Streaming**: Support for real-time data sources (Kafka, Redpanda, WebSockets).

🚧 **Collaboration Features**: Comments, annotations, and @mentions on dashboard widgets.

🚧 **Git Integration**: Version control for dashboard configurations.

## Coming in Q2 2025

📅 **Embedded Analytics**: Embed TechFlow dashboards in your own application.
📅 **SOC 2 Type II Certification**: Enterprise security compliance.
📅 **Multi-Region Data Residency**: Choose where your data is stored (US, EU, APAC).

We're always listening to customer feedback. Have a feature request? Email roadmap@techflow.io or vote on our public roadmap board.`,
    },
  ];

  const documents: Array<{ id: string }> = [];
  for (const docData of documentsData) {
    const existing = await prisma.document.findFirst({
      where: { workspaceId: workspace.id, title: docData.title },
    });

    if (!existing) {
      const doc = await prisma.document.create({
        data: { ...docData, workspaceId: workspace.id },
      });
      documents.push(doc);

      // Create chunks (without embeddings)
      const chunkSize = Math.ceil((docData.rawText?.length || 0) / docData.chunkCount);
      for (let i = 0; i < docData.chunkCount; i++) {
        const start = i * chunkSize;
        const end = Math.min(start + chunkSize, docData.rawText?.length || 0);
        const content = docData.rawText?.slice(start, end) || '';
        await prisma.documentChunk.create({
          data: {
            documentId: doc.id,
            content,
            chunkIndex: i,
            tokenCount: Math.ceil(content.length / 4),
          },
        });
      }
    } else {
      documents.push(existing);
    }
  }

  console.log('✅ Documents + chunks created');

  // ============================================================
  // CONVERSATIONS
  // ============================================================
  const conversationsData = [
    // 8 RESOLVED
    { visitorId: 'visitor-001', status: 'RESOLVED', daysAgo: 28, messages: [
      { role: 'USER', content: "How do I upgrade my plan to Professional?" },
      { role: 'ASSISTANT', content: "Great question! To upgrade to Professional, go to Settings > Billing and click 'Upgrade Plan'. You'll be taken to our secure checkout. The upgrade takes effect immediately and you'll be prorated for the remainder of your current billing cycle.", confidence: 0.89 },
      { role: 'USER', content: "Does it support annual billing?" },
      { role: 'ASSISTANT', content: "Yes! Annual billing saves you 20% compared to monthly. You can select annual billing during checkout. The Professional plan is $39/month billed annually, versus $49/month billed monthly.", confidence: 0.92 },
    ]},
    { visitorId: 'visitor-002', status: 'RESOLVED', daysAgo: 25, messages: [
      { role: 'USER', content: "What's the difference between Pro and Enterprise?" },
      { role: 'ASSISTANT', content: "The main differences are: Professional ($49/mo) includes up to 20 users, 100GB storage, API access, and priority support. Enterprise (custom pricing) adds unlimited users, dedicated infrastructure, SSO/SAML, custom contracts, SLA guarantees, and a dedicated account manager.", confidence: 0.88 },
      { role: 'USER', content: "Do you offer a trial for Enterprise?" },
      { role: 'ASSISTANT', content: "Yes, we offer custom Enterprise trials. Please contact our sales team at enterprise@techflow.io or book a demo at techflow.io/demo. We'll set up a tailored trial environment for your team.", confidence: 0.75 },
    ]},
    { visitorId: 'visitor-003', status: 'RESOLVED', daysAgo: 22, messages: [
      { role: 'USER', content: "How do I export my data?" },
      { role: 'ASSISTANT', content: "You can export your data from Settings > Export. TechFlow supports CSV, JSON, and Excel formats. You can export individual datasets or your entire workspace. For large exports, you'll receive a download link via email when the export is ready.", confidence: 0.91 },
    ]},
    { visitorId: 'visitor-004', status: 'RESOLVED', daysAgo: 20, messages: [
      { role: 'USER', content: "Can I connect to PostgreSQL?" },
      { role: 'ASSISTANT', content: "Absolutely! TechFlow supports PostgreSQL connections. Go to Data Sources > Add Source > PostgreSQL. You'll need your host, port, database name, username, and password. Make sure to whitelist TechFlow's IP ranges (34.100.0.0/16) in your firewall settings.", confidence: 0.94 },
      { role: 'USER', content: "What port should I open?" },
      { role: 'ASSISTANT', content: "The default PostgreSQL port is 5432. Open this port in your firewall for inbound connections from TechFlow's IP range 34.100.0.0/16. If your database uses a custom port, use that instead.", confidence: 0.87 },
    ]},
    { visitorId: 'visitor-005', status: 'RESOLVED', daysAgo: 18, messages: [
      { role: 'USER', content: "Is there a mobile app?" },
      { role: 'ASSISTANT', content: "Yes! TechFlow has mobile apps for both iOS and Android, released in January 2025. You can view dashboards and receive alerts on your mobile device. Download from the App Store or Google Play — search for 'TechFlow Analytics'.", confidence: 0.85 },
    ]},
    { visitorId: 'visitor-006', status: 'RESOLVED', daysAgo: 15, messages: [
      { role: 'USER', content: "My webhook isn't firing" },
      { role: 'ASSISTANT', content: "Let's troubleshoot your webhook. First, verify the webhook URL is correct and publicly accessible. Second, check that your endpoint returns a 200 status code within 5 seconds (otherwise we retry). Third, review the webhook logs in Settings > Webhooks > View Logs for detailed error information.", confidence: 0.71 },
      { role: 'USER', content: "I see a 401 error in the logs" },
      { role: 'ASSISTANT', content: "A 401 error means your webhook endpoint is requiring authentication that TechFlow isn't providing. Either disable authentication on the endpoint, or whitelist TechFlow's IP addresses. Alternatively, use our webhook signing secret to verify requests on your side instead.", confidence: 0.78 },
      { role: 'USER', content: "That fixed it, thanks!" },
      { role: 'ASSISTANT', content: "Glad to hear it! If you need help with anything else, don't hesitate to ask.", confidence: 0.95 },
    ]},
    { visitorId: 'visitor-007', status: 'RESOLVED', daysAgo: 12, messages: [
      { role: 'USER', content: "How do I cancel my subscription?" },
      { role: 'ASSISTANT', content: "To cancel your subscription, go to Settings > Billing > Cancel Subscription. You'll retain access until the end of your current billing period. Your data is kept for 90 days after cancellation, and you can export it anytime. After cancellation, your account switches to the free Starter plan.", confidence: 0.93 },
    ]},
    { visitorId: 'visitor-008', status: 'RESOLVED', daysAgo: 8, messages: [
      { role: 'USER', content: "Can I white-label TechFlow for my clients?" },
      { role: 'ASSISTANT', content: "White-labeling is available on our Enterprise plan. This includes custom branding (your logo and colors), a custom domain, and the ability to remove TechFlow branding entirely. Contact our enterprise team at enterprise@techflow.io to discuss your requirements.", confidence: 0.81 },
      { role: 'USER', content: "What's the minimum commitment for Enterprise?" },
      { role: 'ASSISTANT', content: "Enterprise plans typically start with an annual commitment. Pricing is customized based on your usage, number of users, and specific requirements. Our sales team will work with you to build a package that fits your needs. Book a call at techflow.io/demo.", confidence: 0.74 },
    ]},

    // 4 ACTIVE
    { visitorId: 'visitor-009', status: 'ACTIVE', daysAgo: 0, messages: [
      { role: 'USER', content: "Is there an API for bulk data imports?" },
      { role: 'ASSISTANT', content: "Yes! Our REST API supports bulk imports via the Data Sources endpoint. You can POST up to 10,000 records per request. For larger imports, we recommend our CSV upload feature (up to 500MB) or connecting your database directly. API documentation is at docs.techflow.io/api.", confidence: 0.83 },
    ]},
    { visitorId: 'visitor-010', status: 'ACTIVE', daysAgo: 0, messages: [
      { role: 'USER', content: "What visualization types are supported?" },
      { role: 'ASSISTANT', content: "TechFlow supports 20+ chart types: line charts, bar charts, pie/donut charts, scatter plots, heatmaps, treemaps, gauges, funnels, candlestick charts for financial data, geographic maps, and more. You can also embed custom HTML widgets for complete flexibility.", confidence: 0.88 },
      { role: 'USER', content: "Do you support real-time charts?" },
      { role: 'ASSISTANT', content: "Real-time streaming support is currently in progress (expected March 2025 per our Q1 roadmap). Until then, you can set auto-refresh intervals as short as 30 seconds on any dashboard. This works well for near-real-time use cases.", confidence: 0.79 },
    ]},
    { visitorId: 'visitor-011', status: 'ACTIVE', daysAgo: 0, messages: [
      { role: 'USER', content: "How do I reset my password?" },
      { role: 'ASSISTANT', content: "To reset your password, go to the login page at app.techflow.io and click 'Forgot Password'. Enter your email address and you'll receive a reset link within 5 minutes. Check your spam folder if you don't see it.", confidence: 0.97 },
    ]},
    { visitorId: 'visitor-012', status: 'ACTIVE', daysAgo: 1, messages: [
      { role: 'USER', content: "Do you have SOC 2 certification?" },
      { role: 'ASSISTANT', content: "SOC 2 Type II certification is on our Q2 2025 roadmap. Currently, TechFlow uses enterprise-grade security practices including encryption at rest (AES-256) and in transit (TLS 1.3), regular penetration testing, and role-based access controls. Our security documentation is available at techflow.io/security.", confidence: 0.77 },
    ]},

    // 2 ESCALATED
    { visitorId: 'visitor-013', status: 'ESCALATED', daysAgo: 0, messages: [
      { role: 'USER', content: "I was charged twice this month, I need a refund immediately" },
      { role: 'ASSISTANT', content: "I'm sorry to hear you were charged twice — that's definitely not right. Let me connect you with a human agent who can help further. Our billing team will investigate this and process a refund within 5-7 business days if a duplicate charge is confirmed.", confidence: 0.42 },
      { role: 'SYSTEM', content: 'Conversation escalated to human agent' },
    ]},
    { visitorId: 'visitor-014', status: 'ESCALATED', daysAgo: 1, messages: [
      { role: 'USER', content: "Our Enterprise SLA uptime guarantee isn't being met — we've had 3 outages this month" },
      { role: 'ASSISTANT', content: "I understand this is a serious concern, and I sincerely apologize for the impact on your operations. This requires immediate attention from our Enterprise support team. Let me connect you with a human agent who can help further.", confidence: 0.38 },
      { role: 'SYSTEM', content: 'Conversation escalated to human agent' },
    ]},

    // 1 CLOSED
    { visitorId: 'visitor-015', status: 'CLOSED', daysAgo: 30, messages: [
      { role: 'USER', content: "How many users can I add on the Starter plan?" },
      { role: 'ASSISTANT', content: "The Starter plan supports up to 3 users. If you need more users, consider upgrading to Professional (up to 20 users) or Enterprise (unlimited users).", confidence: 0.95 },
    ]},
  ];

  for (const convData of conversationsData) {
    const existing = await prisma.conversation.findFirst({
      where: { workspaceId: workspace.id, visitorId: convData.visitorId },
    });
    if (existing) continue;

    const daysMs = convData.daysAgo * 24 * 60 * 60 * 1000;
    const createdAt = new Date(Date.now() - daysMs);

    const conv = await prisma.conversation.create({
      data: {
        workspaceId: workspace.id,
        visitorId: convData.visitorId,
        status: convData.status as 'ACTIVE' | 'ESCALATED' | 'RESOLVED' | 'CLOSED',
        createdAt,
        updatedAt: createdAt,
        resolvedAt: convData.status === 'RESOLVED' ? new Date(createdAt.getTime() + 10 * 60 * 1000) : null,
        escalatedAt: convData.status === 'ESCALATED' ? new Date(createdAt.getTime() + 5 * 60 * 1000) : null,
        metadata: {
          pageUrl: 'https://app.techflow.io/dashboard',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          referrer: 'https://google.com',
        },
      },
    });

    let msgTime = createdAt.getTime();
    for (const msg of convData.messages) {
      await prisma.message.create({
        data: {
          conversationId: conv.id,
          role: msg.role as 'USER' | 'ASSISTANT' | 'SYSTEM',
          content: msg.content,
          confidenceScore: msg.confidence || null,
          tokensUsed: msg.confidence ? 150 : null,
          latencyMs: msg.confidence ? Math.floor(800 + Math.random() * 1200) : null,
          createdAt: new Date(msgTime),
        },
      });
      msgTime += 30000; // 30 seconds between messages
    }
  }

  console.log('✅ Conversations created');

  // ============================================================
  // ANALYTICS SNAPSHOTS (30 days)
  // ============================================================
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);

    const dayOfWeek = date.getDay(); // 0=Sun, 6=Sat
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const baseConversations = isWeekend ? 5 : 15;
    const totalConversations = baseConversations + Math.floor(Math.random() * 10);
    const resolvedConversations = Math.floor(totalConversations * (0.72 + Math.random() * 0.16));
    const escalatedConversations = Math.floor(totalConversations * (0.05 + Math.random() * 0.08));
    const trend = 1 + (29 - i) * 0.003; // slight upward trend

    const existing = await prisma.analyticsSnapshot.findUnique({
      where: { workspaceId_date: { workspaceId: workspace.id, date } },
    });
    if (existing) continue;

    await prisma.analyticsSnapshot.create({
      data: {
        workspaceId: workspace.id,
        date,
        totalConversations,
        resolvedConversations: Math.min(resolvedConversations, totalConversations),
        escalatedConversations,
        totalMessages: totalConversations * 3 + Math.floor(Math.random() * 20),
        avgConfidenceScore: Math.min(0.95, (0.72 + Math.random() * 0.16) * trend),
        avgResponseTimeMs: Math.floor(800 + Math.random() * 1700),
        topQuestions: [
          { question: "How do I upgrade my plan?", count: Math.floor(3 + Math.random() * 5) },
          { question: "Can I connect to PostgreSQL?", count: Math.floor(2 + Math.random() * 4) },
          { question: "What's the difference between Pro and Enterprise?", count: Math.floor(2 + Math.random() * 3) },
          { question: "How do I export my data?", count: Math.floor(1 + Math.random() * 3) },
          { question: "Is there a mobile app?", count: Math.floor(1 + Math.random() * 2) },
        ],
        unansweredQuestions: [
          { question: "Do you support HIPAA compliance?", count: Math.floor(1 + Math.random() * 2) },
          { question: "Can I self-host TechFlow?", count: Math.floor(1 + Math.random() * 2) },
          { question: "What's your uptime SLA?", count: Math.floor(1 + Math.random() * 2) },
        ],
      },
    });
  }

  console.log('✅ Analytics snapshots created (30 days)');
  console.log('');
  console.log('🎉 Seed complete!');
  console.log('');
  console.log('Demo credentials:');
  console.log('  Email: alex@techflow.io');
  console.log('  Password: demo123456');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
