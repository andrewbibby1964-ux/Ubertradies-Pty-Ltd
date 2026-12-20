# Uber Tradies

Live Australia-first trades marketplace for UBERTRADIES PTY LTD (ABN 72 702 459 256, ACN 702 459 256), with a global sample catalogue.

Primary service area: Sydney, Central Coast, and Newcastle, New South Wales. Wider Australia is open for live Australian job requests. Auckland, Wellington, London, Manchester, Singapore, and Dubai are listed as a global sample catalogue. Cross-border live pathways stay deferred.

The site is also an installable app. Customers can post jobs, tradies can quote, and live Australian bookings can be paid with Stripe Checkout once payments are connected. Sample jobs and sample quotes are never charged. International checkout stays held. Tradie payouts stay held.

Production host: `https://ubertradies.site`. Persistent trading host: `https://app.ubertradies.site`.

## Local development

```bash
npm install
npm run dev
```

The app uses PGlite locally when `DATABASE_URL` is unset. Customer and tradie demos can be opened from the header. Operator tools are limited to the signed-in administrator. One-tap Admin is disabled.

The on-site secretary can answer marketplace questions and draft a job. It is not a phone service, and no public number is published.

Seeded listings, quotes, and jobs marked Sample are synthetic demonstration records. They stay labelled and do not block real customers or tradies from signing up, posting jobs, quoting, booking, and paying.

Health check: `GET /api/health` returns `{"status":"ok"}` with marketplace counts. On Vercel production, the same route returns HTTP 503 while marketplace storage is still ephemeral.

## Vercel deployment

This repository is the Next.js 15 marketplace export for Vercel. Use:

- Install: `npm ci`
- Build: `npm run build`
- Start: `npm start`

`DATABASE_URL` is required for a live trading site. When it is unset, the app uses local PGlite, which does not share records across Vercel instances. Copy `.env.example` for placeholder names only. Do not commit `.env` files or API keys. The runtime also accepts `POSTGRES_URL` when a hosted Postgres integration injects that name instead.

The production host `https://ubertradies.site` must be attached to the Vercel project that has the persistent Postgres database. If the domain is served by a different Vercel project, copy `DATABASE_URL` and `DATABASE_URL_UNPOOLED` onto that project or move the domain, then redeploy. Until that happens, production requests to `ubertradies.site` and `www.ubertradies.site` redirect to `https://app.ubertradies.site`, which is attached to the Postgres project. If the database password rotates, update those values on the Vercel project that serves the durable host, then redeploy. Production `GET /api/health` returns HTTP 503 while storage is still ephemeral.

Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in Vercel for Checkout and webhook confirmation. Use live restricted keys that start with `rk_live_` for real charges. Test keys stay off the live trading host. Restricted keys that start with `rk_` are accepted. If either value is missing, the matching Stripe route fails safely and no charge is taken. Point the Stripe webhook at `https://app.ubertradies.site/api/stripe/webhook` and enable `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Checkout return URLs use the host that started payment.

Existing `.github/workflows` files for DNS, HTTPS, secret preflight, and domain monitoring are preserved in this repository.
