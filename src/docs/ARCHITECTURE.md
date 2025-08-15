## Backend Architecture

- Express.js API server
- PostgreSQL with Prisma ORM
- JWT-based stateless auth
- Email verification via Nodemailer
- Stripe subscriptions with webhook sync
- Role-based access control (USER, ADMIN)
- Swagger docs at `/api/docs`

### Modules
- `auth`: signup, login, email verify, resend verification
- `users`: profile, admin users list
- `billing`: checkout session, subscription retrieval, webhook sync

### Tech Stack
- Node.js 20, Express 4
- Prisma 5 on PostgreSQL
- JWT (HS256) via `jsonwebtoken`
- Nodemailer SMTP transporter
- Stripe v2024 API
- Helmet, CORS, Morgan

### Database Schema
- `User(id, email, passwordHash, name, role, emailVerified, verifiedAt, stripeCustomerId, createdAt, updatedAt)`
- `EmailVerificationToken(id, tokenHash, userId, expiresAt, createdAt)`
- `Subscription(id, userId, stripeSubscriptionId, status, priceId, currentPeriodStart, currentPeriodEnd, cancelAtPeriodEnd, createdAt, updatedAt)`

### Flows
- Signup: create user -> create token -> email verify link -> verify -> mark verified.
- Login: email + password -> JWT.
- Billing: create Stripe customer -> Checkout Session -> webhook updates Subscription.
- Admin: protected by `requireAdmin` middleware.

### Environment
See `.env.example`. Set DB, JWT, SMTP, Stripe keys.

### Deployment
- Dockerfile, Render blueprint `render.yaml`, GitHub Actions for Render hook or Railway CLI.
- Migrations via `prisma migrate deploy` at post-deploy.