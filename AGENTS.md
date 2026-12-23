# Uber Tradies

Uber Tradies is a worldwide pathway and guide for people who need workers and people who need work. It is operated by UBERTRADIES PTY LTD. People stay independent. The work must be legal. The site shows the next step and leaves the choice with the visitor.

## Local development

```bash
npm install
npm run dev
```

The app uses PGlite when `DATABASE_URL` is unset. Customer and tradie demos are in the header.

Useful checks:

```bash
npm test
npm run typecheck
npm run lint
curl -sS http://127.0.0.1:3000/api/health
```

## Worldwide work-site checks

A usable work site lets anyone:

1. Open `/` and choose language, then need workers or need work.
2. Browse open jobs at `/jobs` without signing in. Country and category filters stay in the URL, including `?country=Kenya`. Edinburgh, Glasgow, Belfast, and Cardiff jobs belong under United Kingdom.
3. Open a public job at `/jobs/{id}` and sign in only to quote.
4. Register or post a job with a country other than Australia. Forms should not force Sydney. After a country is chosen, the city field should show a real city, not stay blank.
5. Find providers at `/tradies` in any country.
6. Read leftover profile and job copy in the selected language.

Health should report `storage`, `payments`, `webhooks`, `emailAlerts`, and `smsAlerts`.

## Production

- Host: `https://ubertradies.site`
- Vercel project: `ubertradies`
- Persistent storage needs `DATABASE_URL`
- Checkout needs `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`
- Job-alert email needs `RESEND_API_KEY` and `JOB_ALERT_FROM_EMAIL`
- Job-alert SMS needs `INFOBIP_API_KEY`, `INFOBIP_BASE_URL`, and `INFOBIP_SMS_FROM`

Do not invent, print, or commit secrets. If alert providers are missing, health reports them as `queued` and `/launch-status` says the alerts are recorded until a provider is added.

## Cursor Cloud specific instructions

- Start the app with `npm run dev` if it is not already listening on port 3000.
- Verify UI changes in the browser: homepage starting gate, `/jobs`, a public job page, `/register`, and `/jobs/new` after a customer demo sign-in.
- Check `/api/health` locally and, when needed, on `https://ubertradies.site/api/health`.
- Production currently follows `main`. Branch previews follow the pull request branch.
