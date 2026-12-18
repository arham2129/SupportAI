# SupportAI

**AI Customer Support Agent Builder** — Train an AI support agent on your docs. Embed a chat widget on your site.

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
| Auth | Express JWT sessions with Zustand in the dashboard |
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
npm ci

# Set up environment variables
cp server/.env.example server/.env
cp apps/web/.env.local.example apps/web/.env.local

# Edit both .env files with your credentials

npm run db:generate --workspace @supportai/server

# Initialize an empty database with pgvector available
npm run db:migrate

# Optional for a disposable local database only
npm run db:seed

# Start the dashboard, API and widget watcher
npm run dev
```

Set `DATABASE_URL`, `REDIS_URL` and a unique `JWT_SECRET` of at least 16 characters in `server/.env`. Set a unique `NEXTAUTH_SECRET` for the NextAuth v4 credentials route in `apps/web/.env.local`. Set `NEXT_PUBLIC_API_URL` to the API origin without a path. Configure provider credentials before using AI, storage or billing.

Use a new database with permission to enable the vector extension. If you previously provisioned tables with Prisma db push, back up the database and compare its schema with the initial migration before [baselining it](https://www.prisma.io/docs/orm/prisma-migrate/workflows/baselining).

### Try the dashboard

Open [localhost:3000](http://localhost:3000). After local seeding, sign in with `alex@techflow.io` and `demo123456`. Never seed a shared or production database. The API at [localhost:3001](http://localhost:3001) must verify the account and workspace memberships. Some dashboard panels use sample data.

The widget watcher writes to `server/public/widget`. The API serves the built script at [widget/embed.iife.js](http://localhost:3001/widget/embed.iife.js). For background jobs, build the server and run `npm run worker --workspace @supportai/server` separately.

### Verification

Run `npx tsx --tsconfig apps/web/tsconfig.json --test auth.test.cjs` for the dashboard session tests and `npm run build` for all three production builds.

## License

[MIT](LICENSE)
