import {
  ADVERTISING_PLAN,
  LEAD_CREDIT_PACK_IDS,
  LEGACY_LEAD_PACK_IDS,
  YEARLY_LEAD_PACK_IDS,
  canonicalCreditPackId,
  checkoutBaseAmountAud,
  creditPack,
  stripeCurrency,
  type CheckoutProductId,
  type CreditCurrency,
} from "./credits";
import { convertAudAmount, type FxTable } from "./fx/convert";
import { fallbackFxTable } from "./fx/rates";
import { sql, sqlOne, withTransaction } from "./db";
import { paymentIntentId, retrieveCheckoutSession, stripeConfigured } from "./stripe";
import { consumeSubscriptionCredits, hasActiveMonthlySubscription } from "./subscriptions";

export type CreditPurchase = {
  id: string;
  user_id: string;
  pack_id: string;
  credits: number;
  amount_cents: number;
  currency: string;
  base_amount_aud?: number | string | null;
  fx_rate?: number | string | null;
  fx_as_of?: string | null;
  fx_source?: string | null;
  status: "pending" | "paid" | "failed" | "cancelled";
  stripe_session_id: string | null;
  stripe_payment_intent: string | null;
  created_at: string;
  paid_at: string | null;
};

export type CreditLedgerEntry = {
  id: string;
  user_id: string;
  delta_credits: number;
  reason: string;
  reference_type: string | null;
  reference_id: string | null;
  created_at: string;
};

export class InsufficientCreditsError extends Error {
  balance: number;
  required: number;
  constructor(balance: number, required: number) {
    super(`This action needs ${required} credit${required === 1 ? "" : "s"}. Your balance is ${balance}.`);
    this.balance = balance;
    this.required = required;
  }
}

type QueryFn = typeof sql;

async function lockUser(query: QueryFn, userId: string): Promise<void> {
  await query(`select id from users where id = $1 for update`, [userId]);
}

async function balanceWith(query: QueryFn, userId: string): Promise<number> {
  const row = (
    await query<{ n: string }>(`select coalesce(sum(delta_credits), 0)::text as n from credit_ledger where user_id = $1`, [
      userId,
    ])
  )[0];
  return Number(row?.n ?? 0);
}

export async function hasPaidCreditPack(userId: string): Promise<boolean> {
  const row = await sqlOne<{ id: string }>(
    `select id from credit_purchases
     where user_id = $1 and status = 'paid'
       and (
         pack_id <> all($2::text[])
         or paid_at >= now() - interval '31 days'
       )
     limit 1`,
    [userId, [...LEGACY_LEAD_PACK_IDS]],
  );
  if (row) return true;
  return hasActiveMonthlySubscription(userId);
}

export async function hasBusinessAdvertising(userId: string): Promise<boolean> {
  const row = await sqlOne<{ id: string }>(
    `select id from credit_purchases
     where user_id = $1 and pack_id = $2 and status = 'paid'
       and paid_at >= now() - interval '12 months'
     limit 1`,
    [userId, ADVERTISING_PLAN.id],
  );
  return Boolean(row);
}

export async function hasLeadCreditPack(userId: string): Promise<boolean> {
  const row = await sqlOne<{ id: string }>(
    `select id from credit_purchases
     where user_id = $1 and status = 'paid'
       and (
         (pack_id = $2 and paid_at >= now() - interval '12 months')
         or (pack_id = any($3::text[]) and paid_at >= now() - interval '12 months')
         or (pack_id = any($4::text[]) and paid_at >= now() - interval '31 days')
       )
     limit 1`,
    [userId, ADVERTISING_PLAN.id, [...YEARLY_LEAD_PACK_IDS], [...LEGACY_LEAD_PACK_IDS]],
  );
  if (row) return true;
  return hasActiveMonthlySubscription(userId);
}

export function isLeadCreditPackId(packId: string): boolean {
  return (LEAD_CREDIT_PACK_IDS as readonly string[]).includes(packId);
}

export async function getCreditBalance(userId: string): Promise<number> {
  const row = await sqlOne<{ n: string }>(
    `select coalesce(sum(delta_credits), 0)::text as n from credit_ledger where user_id = $1`,
    [userId],
  );
  return Number(row?.n ?? 0);
}

export async function listRecentLedger(userId: string, limit = 20): Promise<CreditLedgerEntry[]> {
  return sql<CreditLedgerEntry>(
    `select * from credit_ledger where user_id = $1 order by created_at desc limit $2`,
    [userId, limit],
  );
}

export async function hasLeadUnlock(jobId: string, userId: string): Promise<boolean> {
  const row = await sqlOne<{ id: string }>(`select id from lead_unlocks where job_id = $1 and user_id = $2`, [
    jobId,
    userId,
  ]);
  return Boolean(row);
}

export async function createPendingPurchase(input: {
  userId: string;
  packId: CheckoutProductId;
  currency: CreditCurrency;
  fx?: FxTable;
}): Promise<CreditPurchase> {
  const packId = canonicalCreditPackId(input.packId) as CheckoutProductId;
  const advertising = packId === ADVERTISING_PLAN.id;
  const pack = advertising ? null : creditPack(packId);
  if (!advertising && !pack) throw new Error("Unknown credit pack.");
  const holdsLeadCreditPack = advertising ? false : await hasLeadCreditPack(input.userId);
  const baseAmount = advertising ? ADVERTISING_PLAN.amount : checkoutBaseAmountAud(pack!, holdsLeadCreditPack);
  const quote = convertAudAmount(baseAmount, input.currency, input.fx ?? fallbackFxTable());
  const purchase = await sqlOne<CreditPurchase>(
    `insert into credit_purchases (user_id, pack_id, credits, amount_cents, currency, base_amount_aud, fx_rate, fx_as_of, fx_source)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     returning *`,
    [
      input.userId,
      advertising ? ADVERTISING_PLAN.id : pack!.id,
      advertising ? 0 : pack!.credits,
      quote.stripeAmount,
      stripeCurrency(input.currency),
      quote.baseAmount,
      quote.rate,
      quote.asOf,
      quote.source,
    ],
  );
  if (!purchase) throw new Error("Could not start credit checkout.");
  return purchase;
}

export async function attachPurchaseSession(purchaseId: string, sessionId: string): Promise<void> {
  await sqlOne(`update credit_purchases set stripe_session_id = $2 where id = $1 and status = 'pending' returning id`, [
    purchaseId,
    sessionId,
  ]);
}

export async function cancelPendingPurchase(purchaseId: string): Promise<void> {
  await sqlOne(`update credit_purchases set status = 'cancelled' where id = $1 and status = 'pending' returning id`, [
    purchaseId,
  ]);
}

export async function getPurchaseById(purchaseId: string): Promise<CreditPurchase | null> {
  return sqlOne<CreditPurchase>(`select * from credit_purchases where id = $1`, [purchaseId]);
}

export async function getPurchaseBySession(sessionId: string): Promise<CreditPurchase | null> {
  return sqlOne<CreditPurchase>(`select * from credit_purchases where stripe_session_id = $1`, [sessionId]);
}

export async function fulfillCreditPurchase(
  purchaseId: string,
  sessionId: string,
  paymentIntent: string | null,
): Promise<CreditPurchase | null> {
  return withTransaction(async (query) => {
    const purchase = (await query<CreditPurchase>(`select * from credit_purchases where id = $1 for update`, [purchaseId]))[0];
    if (!purchase) return null;
    if (purchase.status === "paid") return purchase;
    if (purchase.status !== "pending") return purchase;

    await lockUser(query, purchase.user_id);
    await query(
      `update credit_purchases
       set status = 'paid', paid_at = now(), stripe_session_id = $2, stripe_payment_intent = $3
       where id = $1`,
      [purchase.id, sessionId, paymentIntent],
    );
    if (purchase.credits > 0) {
      await query(
        `insert into credit_ledger (user_id, delta_credits, reason, reference_type, reference_id)
         values ($1, $2, 'credit_pack_purchase', 'credit_purchase', $3)
         on conflict (user_id, reference_type, reference_id)
         where reference_type is not null and reference_id is not null
         do nothing`,
        [purchase.user_id, purchase.credits, purchase.id],
      );
    }
    return (await query<CreditPurchase>(`select * from credit_purchases where id = $1`, [purchase.id]))[0] ?? null;
  });
}

export async function confirmCreditCheckoutSession(
  sessionId: string,
  userId?: string,
): Promise<CreditPurchase | null> {
  if (!stripeConfigured()) return null;
  const session = await retrieveCheckoutSession(sessionId);
  if (session.metadata?.kind !== "credit_pack") return null;
  const purchaseId = session.metadata.purchase_id || session.client_reference_id;
  if (!purchaseId) return null;
  const purchase = await getPurchaseById(purchaseId);
  if (!purchase) return null;
  if (userId && purchase.user_id !== userId) return null;
  if (session.payment_status === "unpaid" || session.payment_status !== "paid") return purchase;
  if (session.amount_total != null && session.amount_total !== purchase.amount_cents) return null;
  if (session.currency && session.currency !== purchase.currency) return null;
  return fulfillCreditPurchase(purchase.id, session.id, paymentIntentId(session));
}

export async function spendCredits(
  query: QueryFn,
  input: {
    userId: string;
    credits: number;
    reason: string;
    referenceType: string;
    referenceId: string;
  },
): Promise<number> {
  if (input.credits <= 0) return balanceWith(query, input.userId);
  await lockUser(query, input.userId);
  const existing = (
    await query<{ id: string }>(
      `select id from credit_ledger where user_id = $1 and reference_type = $2 and reference_id = $3`,
      [input.userId, input.referenceType, input.referenceId],
    )
  )[0];
  if (existing) return balanceWith(query, input.userId);

  const balance = await balanceWith(query, input.userId);
  if (balance < input.credits) {
    throw new InsufficientCreditsError(balance, input.credits);
  }
  await query(
    `insert into credit_ledger (user_id, delta_credits, reason, reference_type, reference_id)
     values ($1, $2, $3, $4, $5)`,
    [input.userId, -input.credits, input.reason, input.referenceType, input.referenceId],
  );
  await consumeSubscriptionCredits(query, input.userId, input.credits);
  return balance - input.credits;
}

export async function recordLeadUnlock(
  query: QueryFn,
  input: { jobId: string; userId: string; credits: number; deliveryChannel?: string },
): Promise<boolean> {
  const existing = (
    await query<{ id: string }>(`select id from lead_unlocks where job_id = $1 and user_id = $2 for update`, [
      input.jobId,
      input.userId,
    ])
  )[0];
  if (existing) return false;
  await query(`insert into lead_unlocks (job_id, user_id, credits_spent, delivery_channel) values ($1, $2, $3, $4)`, [
    input.jobId,
    input.userId,
    input.credits,
    input.deliveryChannel === "sms" || input.deliveryChannel === "both" ? input.deliveryChannel : "email",
  ]);
  return true;
}
