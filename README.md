# Uber Tradies

Uber Tradies is the local and international marketplace for trades, labour, training and professional services, operated by UBERTRADIES PTY LTD (ABN 72 702 459 256, ACN 702 459 256). Local work is listed in every city and region, and anyone in any country can post a job or service request, including international and cross-border work. Providers in any other country can view and quote. Remote, Cross-Border, and International locations are supported. Australia and New Zealand remain fully covered.

Local and international live trading is open. Quotes use the job currency. Platform credit packs are billed in any currency supported by Stripe, converted from AUD using daily exchange rates. Providers self-declare credentials; clients and government buyers must verify licences independently. Readiness, trust, and procurement notes are at `/readiness`.

The site is also an installable app. Customers can post requests for lawful work, providers can quote, and live users spend platform credits purchased with Stripe Checkout. Job and service settlements stay off-platform. Public advertising notices are on `/advertise`.

Native iOS and Android apps live in `mobile/` as an isolated Expo package. They do not change the root Next.js `npm test` or `npm run build`. Store listing copy and the owner enrolment checklist are in `docs/app-store-submission-kit.md`.

Production host: `https://ubertradies.site`.

Alias domains can redirect to that host after DNS points at Vercel: `ubertradies.shop`, `ubertradies.store`, `ubertradies.us`, `ubertradies.company`, and `ubertradies.net`. `ubertradies.org` and `ubertradies.online` are already on the Vercel account, but they still need to be moved onto the live project and pointed at Vercel DNS.

## Local development

```bash
npm install
npm run dev
```

The app uses PGlite locally when `DATABASE_URL` is unset. Operator tools are limited to the signed-in administrator. One-tap Admin is disabled.

The on-site secretary can answer marketplace questions and draft a job. It is not a phone service, and no public number is published.

Public pages, APIs, and the sitemap show only real registered providers and real posted jobs. Previously seeded Sample / Demo records stay hidden from public listing.

Health check: `GET /api/health` returns `{"status":"ok"}` with marketplace counts. On Vercel production, the same route returns HTTP 503 while marketplace storage is still ephemeral.

## Vercel deployment

This repository is the Next.js 15 marketplace export for Vercel. Use:

- Install: `npm ci`
- Build: `npm run build`
- Start: `npm start`

`DATABASE_URL` is required for a live trading site. When it is unset, the app uses local PGlite, which does not share records across Vercel instances. Copy `.env.example` for placeholder names only. Do not commit `.env` files or API keys. The runtime also accepts `POSTGRES_URL` when a hosted Postgres integration injects that name instead.

The production host `https://ubertradies.site` must be attached to the Vercel project that has the persistent Postgres database. Alias domains should 308-redirect to `ubertradies.site`. At GoDaddy or SiteGround, point each alias apex to Vercel with A records `216.150.1.1` and `216.150.16.1`, and point `www` with CNAME `cname.vercel-dns.com`. If the domain is served by a different Vercel project, copy `DATABASE_URL` and `DATABASE_URL_UNPOOLED` onto that project or move the domain, then redeploy. If the database password rotates, update those values on the Vercel project that serves the domain, then redeploy. Production `GET /api/health` returns HTTP 503 while storage is still ephemeral.

Set `RESEND_API_KEY` for live email delivery of accepted leads and customer job updates. Automated mail sends from `Uber Tradies <notifications@ubertradies.site>` unless `LEAD_DELIVERY_FROM_EMAIL` or `JOB_ALERT_FROM_EMAIL` is set to another approved `@ubertradies.site` or `@ubertradies.org` address. Replies go to `operations@ubertradies.org`. Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM_NUMBER` for live SMS. If those keys are missing, lead acceptance and job posting still succeed, the details stay on screen, and delivery is recorded as `queued_provider_not_configured` until the keys are added.

Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in Vercel for Checkout and webhook confirmation. Use live restricted keys that start with `rk_live_` for real charges. Test keys stay off the live trading host. Restricted keys that start with `rk_` are accepted. If either value is missing, the matching Stripe route fails safely and no charge is taken. Point the Stripe webhook at `https://ubertradies.site/api/stripe/webhook` and enable `checkout.session.completed` and `checkout.session.async_payment_succeeded`.

Existing `.github/workflows` files for DNS, HTTPS, secret preflight, and domain monitoring are preserved in this repository.
For GitHub Actions deployment, repository secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` are required. Slack/email alert secrets are optional and only used when configured.
