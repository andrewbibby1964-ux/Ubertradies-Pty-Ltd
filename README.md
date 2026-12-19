# Uber Tradies

Controlled private/team Australia-first trades marketplace pre-launch for UBERTRADIES PTY LTD (ABN 72 702 459 256, ACN 702 459 256).

Primary service area: Sydney, Central Coast, and Newcastle, New South Wales. Cross-border and international pathways are deferred.

UBERTRADIES PTY LTD is separate from the sole-trader record Uber Tradies / Andrew James Bibby (ABN 81 849 194 804) and from Structural Landscaping & Swimming Pool Builders Pty Ltd (ABN 59 633 765 992).

The site is also an installable app. Non-sample bookings can be paid with Stripe Checkout once `STRIPE_SECRET_KEY` is set. Sample jobs are never charged. Tradie payouts stay held. Terms and Privacy remain drafts pending formal legal review. The published app stays private, so Stripe webhooks cannot reach it until the app is Public.

## Local development

```bash
npm install
npm run dev
```

The app uses PGlite locally when `DATABASE_URL` is unset. Customer and tradie demos can be opened from the header. Operator tools are limited to the signed-in administrator. One-tap Admin is disabled.

The on-site secretary can answer pre-launch questions and draft a test job. It is not a phone service, and no public number is published.

Seeded listings, quotes, and jobs are synthetic sample data for internal private/team testing.

Privacy Policy and Terms of Use are drafts pending formal legal review.

## Vercel deployment

This repository is the Next.js 15 marketplace export for Vercel. Use:

- Install: `npm ci`
- Build: `npm run build`
- Start: `npm start`

`DATABASE_URL` is optional for a first Vercel preview: when it is unset, the app uses local PGlite. Copy `.env.example` for placeholder names only. Do not commit `.env` files or API keys.

Live payments remain on hold. Leave `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` unset until launch gates clear. Sample jobs are never charged, and tradie payouts stay held.

Existing `.github/workflows` files for DNS, HTTPS, secret preflight, and domain monitoring are preserved in this repository.
