# SupportAI

**AI Customer Support Agent Builder** — Train an AI support agent on your docs. Deploy in 5 minutes.

## Overview

SupportAI is a multi-tenant B2B SaaS platform that lets businesses upload their knowledge base (PDFs, URLs, plain text), configure an AI chatbot, and embed it on their website as a customer support widget. The AI answers customer questions using RAG (Retrieval-Augmented Generation) grounded in the uploaded documents.

## Screenshots

These screenshots show the built-in TechFlow demo workspace with sample conversations and metrics.

![SupportAI dashboard showing recent conversations, response times and active escalations](docs/screenshots/overview.png)

| Chatbot Studio | Analytics |
| --- | --- |
| [![Agent greeting, escalation settings and live widget preview](docs/screenshots/chatbot.png)](docs/screenshots/chatbot.png) | [![Conversation volume, resolution rates and outcomes over 30 days](docs/screenshots/analytics.png)](docs/screenshots/analytics.png) |

## Features

- 🤖 **AI-Powered Support** — GPT-4o-mini with RAG from your knowledge base
- 📚 **Knowledge Base** — Upload PDFs, scrape URLs, or paste plain text
- 💬 **Embeddable Widget** — Single script tag, works on any website
- 🔀 **Human Escalation** — Low-confidence answers route to human agents
- 📊 **Analytics** — Resolution rates, top questions, response times
- 🏢 **Multi-tenant** — Complete workspace isolation per customer
- 💳 **Stripe Billing** — Free / Pro / Enterprise plans

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS 3.x + shadcn/ui |
| State | Zustand |
| Backend | Node.js + Express 4 |
| Database | PostgreSQL 15 + pgvector |
| ORM | Prisma 5 |
| Vector Store | pgvector |
| AI | OpenAI gpt-4o-mini + text-embedding-3-small |
| File Storage | AWS S3 / Cloudflare R2 |
| Payments | Stripe |
| Auth | NextAuth.js v5 |
| Queue | BullMQ + Redis |
| Real-time | Socket.IO |
| Charts | Recharts |

## Project Structure

```
supportai/
├── apps/
│   ├── web/        # Next.js dashboard
│   └── widget/     # Embeddable chat widget
├── packages/
│   └── shared/     # Shared types & constants
├── server/         # Express API + workers
└── package.json    # Workspace root
```

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL 15+ with pgvector extension
- Redis 7+
- npm 9+

### Installation

```bash
# Clone and install
git clone https://github.com/arham2129/SupportAI.git
cd SupportAI
npm install

# Set up environment variables
cp server/.env.example server/.env
cp apps/web/.env.local.example apps/web/.env.local

# Edit both .env files with your credentials

# Run database migrations
npm run db:migrate

# Seed demo data
npm run db:seed

# Start all services
npm run dev
```

### Services

| Service | URL |
|---------|-----|
| Dashboard | http://localhost:3000 |
| API | http://localhost:3001 |
| Widget Dev Server | http://localhost:3002 |

## Deployment

- **Frontend:** Vercel (connect to `apps/web`)
- **Backend + DB + Redis:** Railway
- **Widget:** Served as static file from backend at `/widget/embed.js`

## License

MIT
