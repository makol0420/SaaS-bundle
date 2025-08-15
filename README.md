# SaaS Backend

Express.js + PostgreSQL (Prisma) backend with JWT auth, email verification, Stripe subscriptions, and Swagger docs.

## Setup

1. Copy `.env.example` to `.env` and fill values
2. Install deps: `npm install`
3. Generate Prisma client: `npm run prisma:generate`
4. Run migrations: `npm run prisma:migrate:dev`
5. Start: `npm run dev`

Docs at `/api/docs`.

Stripe webhook: configure endpoint `/api/billing/webhook` with your `STRIPE_WEBHOOK_SECRET`. Ensure raw body is passed.