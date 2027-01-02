# Referral reward eligibility

Registration records attribution only; it never grants spendable credits.

A reward now requires both providers to have verified email addresses and an operator-reviewed business with a valid, distinct ABN. The referred provider must also have an active, non-sample listing with a trade and service area, and a confirmed paid Stripe credit purchase (including a payment intent and payment timestamp). Completing a job alone no longer qualifies.

## Operator review and rollout

Migration `061_referral_business_eligibility.sql` deliberately does not turn existing “Compliance Checked” labels into referral approvals. Before approving a business for referral rewards, verify that its current ABN and business/legal identity belong to that provider. Use the existing operator review to set “Compliance Checked” explicitly after that review. For an already-checked listing, move it to “Under Review” and then back after reviewing it.

The approval is bound to the current ABN, business name, and legal name. A database trigger clears it on changes to those details (including edits through provider setup), or when the review status is downgraded. A stale operator save cannot approve changed identity details. Operator review is the trust boundary: an ABN checksum alone does not verify ownership.

Awards retain the normalized business ABNs used at award time. Each referred business can qualify once, and each referring business can earn at most ten ten-credit awards across accounts. Existing awards conservatively consume identity limits using the ABNs on file at migration time; this is not retroactive identity verification. The original per-account cap and idempotency guard remain in place. Account/profile row locks, business-level advisory locks, the award, and its ledger entry are part of one transaction.

This change does not reverse historical awards or spend credits, and it does not change purchased-credit balances. Review historical suspicious awards separately before making any balance corrections.

## Verification

`src/lib/security-review.test.ts` exercises the migrated local PostgreSQL schema (PGlite), including unverified signups, paid-but-unreviewed businesses, email verification, payment status, approval invalidation, same-business referrals, cross-account deduplication/caps, replay, and rollback when ledger insertion fails. PGlite serializes transactions; these tests are not a hosted PostgreSQL concurrency/load test.
