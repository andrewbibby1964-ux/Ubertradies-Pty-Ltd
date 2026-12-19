# Uber Tradies

Live Australia-first trades marketplace for UBERTRADIES PTY LTD (ABN 72 702 459 256, ACN 702 459 256), with a global sample catalogue.

Primary service area: Sydney, Central Coast, and Newcastle, New South Wales. Wider Australia is open for live Australian job requests. Auckland, Wellington, London, Manchester, Singapore, and Dubai are listed as a global sample catalogue. Cross-border live pathways stay deferred.

The site is also an installable app. Customers can post jobs, tradies can quote, and live Australian bookings can be paid with Stripe Checkout once `STRIPE_SECRET_KEY` is set. Sample jobs and sample quotes are never charged. International checkout stays held. Tradie payouts stay held.

## Local development

```bash
npm install
npm run dev
```

The app uses PGlite locally when `DATABASE_URL` is unset. Customer and tradie demos can be opened from the header. Operator tools are limited to the signed-in administrator. One-tap Admin is disabled.

The on-site secretary can answer marketplace questions and draft a job. It is not a phone service, and no public number is published.

Seeded listings, quotes, and jobs marked Sample are synthetic demonstration records. They stay labelled and do not block real customers or tradies from signing up, posting jobs, quoting, booking, and paying.

Health check: `GET /api/health` returns `{"status":"ok"}` with marketplace counts.

## Vercel deployment

This repository is the Next.js 15 marketplace export for Vercel. Use:

- Install: `npm ci`
- Build: `npm run build`
- Start: `npm start`

`DATABASE_URL` is optional for a first Vercel preview: when it is unset, the app uses local PGlite. Copy `.env.example` for placeholder names only. Do not commit `.env` files or API keys.

Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in Vercel for live Checkout and webhook confirmation. If either key is missing, the matching Stripe route fails safely with a clear message and no charge is taken. Point the Stripe webhook at `/api/stripe/webhook`.

Existing `.github/workflows` files for DNS, HTTPS, secret preflight, and domain monitoring are preserved in this repository.
