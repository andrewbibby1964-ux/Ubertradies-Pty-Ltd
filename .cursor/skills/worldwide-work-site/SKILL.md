---
name: worldwide-work-site
description: Keep Uber Tradies usable as a worldwide work site. Use when checking posting work, finding work, languages, location defaults, job alerts, health, or production readiness.
---

# Worldwide work site

Use this when making Uber Tradies usable for anyone who needs workers or needs work, anywhere.

## Product rules

- Uber Tradies is a pathway and a guide, not an employer.
- People stay independent if the work is legal.
- Show the next step. Do not auto-assign work or take the choice away.
- Sample records stay labelled.

## Check the live flows

1. Open the homepage. Confirm language choice, starting gate, and both paths: need workers, need work.
2. Open `/jobs`. Confirm open jobs are visible without signing in, including sample labels. Filter by Kenya and confirm the URL keeps `country=Kenya`. On the shared production database, confirm the Nairobi sample is present after migrations.
3. Open one job. A guest should see the public listing and a sign-in path to quote. A Nairobi sample job should show KES, not AUD.
4. Open `/register` and `/jobs/new`. Confirm the country is not forced to Australia for a visitor whose time zone is elsewhere. After choosing Kenya, the city should suggest Nairobi.
5. Open `/tradies` and search a non-Australian country.
6. Switch language and confirm Open jobs, register, and profile labels change.
7. Read `/api/health` and `/launch-status`.

## Connectors and secrets

- Vercel, Postgres, and Stripe Checkout are the live trading services.
- Job-alert email uses Resend (`RESEND_API_KEY`).
- Job-alert SMS uses Infobip (`INFOBIP_API_KEY`, `INFOBIP_BASE_URL`).
- If those environment names are missing, say alerts are queued. Do not invent keys.
- Do not send marketplace mail from a personal inbox.
- Do not print secrets.

## Done when

- A visitor can find work or post work from any country.
- Public job browsing works without an account.
- Location defaults follow the visitor or the saved account location.
- Health and launch status show whether alerts can actually send.
- Tests, typecheck, and a browser walkthrough pass.
