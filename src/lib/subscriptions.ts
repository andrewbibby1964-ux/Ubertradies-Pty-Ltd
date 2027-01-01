import { sql, sqlOne, withTransaction } from "./db";
import {
  isActiveSubscriptionStatus,
  isMonthlyPlanId,
  clampAlertRadius,
  limitsForPlan,
  monthlyPlan,
  monthlyPlanAmountCents,
  stripePriceIdForPlan,
  MONTHLY_PLAN_CHECKOUT_CLOSED_MESSAGE,
  MONTHLY_PLANS_OPEN_FOR_NEW_PURCHASE,
  type MonthlyPlanId,
  type PlanLimits,
} from "./subscription-plans";
import {
  cancelStripeSubscription,
  expireCheckoutSession,
  subscriptionIdFromInvoice,
  retrieveCheckoutSession,
  retrieveInvoice,
  retrieveSubscription,
  stripeConfigured,
  stripeObjectId,
  subscriptionPeriod,
  type StripeInvoice,
  type StripeSubscription,
} from "./stripe";

export type QueryFn = typeof sql;

export type TradieSubscription = {
  id: string;
  user_id: string;
  plan_id: MonthlyPlanId;
  status: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  stripe_checkout_session_id: string | null;
  cancel_at_period_end: boolean;
  current_period_start: string | null;
  current_period_end: string | null;
  period_credits_granted: string | number;
  period_credits_remaining: string | number;
  created_at: string;
  updated_at: string;
};

const OPEN_STATUSES = ["incomplete", "active", "trialing", "past_due"];

function asNumber(value: string | number | null | undefined): number {
  return Number(value ?? 0);
}

function unixToIso(seconds: number | null): string | null {
  return seconds ? new Date(seconds * 1000).toISOString() : null;
}

function periodEndIso(subscription: StripeSubscription): string | null {
  return unixToIso(subscriptionPeriod(subscription).end);
}

function periodStartIso(subscription: StripeSubscription): string | null {
  return unixToIso(subscriptionPeriod(subscription).start);
}

function planIdFromPriceMetadata(price: {
  metadata?: Record<string, string>;
  product?: string | { metadata?: Record<string, string> } | null;
} | null | undefined): MonthlyPlanId | null {
  const fromPrice = price?.metadata?.plan_id ?? "";
  if (isMonthlyPlanId(fromPrice)) return fromPrice;
  const product = price?.product;
  if (product && typeof product === "object") {
    const fromProduct = product.metadata?.plan_id ?? "";
    if (isMonthlyPlanId(fromProduct)) return fromProduct;
  }
  return null;
}

export function planIdFromStripePrice(subscription: StripeSubscription): MonthlyPlanId | null {
  const price = subscription.items?.data?.[0]?.price;
  const priceId = price?.id ?? "";
  if (priceId) {
    for (const planId of ["starter", "pro", "business"] as const) {
      const plan = monthlyPlan(planId);
      if (plan && stripePriceIdForPlan(plan) && stripePriceIdForPlan(plan) === priceId) return planId;
    }
  }
  const fromMetadata = planIdFromPriceMetadata(price);
  if (fromMetadata) return fromMetadata;
  const unitAmount = price?.unit_amount;
  const currency = (price?.currency ?? "aud").trim().toLowerCase();
  if (currency === "aud" && typeof unitAmount === "number" && Number.isFinite(unitAmount)) {
    for (const planId of ["starter", "pro", "business"] as const) {
      const plan = monthlyPlan(planId);
      if (plan && monthlyPlanAmountCents(plan) === unitAmount) return planId;
    }
  }
  return null;
}

export function planIdFromStripeSubscription(subscription: StripeSubscription): MonthlyPlanId | null {
  const fromPrice = planIdFromStripePrice(subscription);
  if (fromPrice) return fromPrice;
  const metadataPlan = subscription.metadata?.plan_id ?? "";
  if (isMonthlyPlanId(metadataPlan)) return metadataPlan;
  return null;
}

export function subscriptionIsCurrentlyActive(
  row: Pick<TradieSubscription, "status" | "current_period_end"> | null,
  now: Date = new Date(),
): boolean {
  if (!row || !isActiveSubscriptionStatus(row.status)) return false;
  if (!row.current_period_end) return row.status === "active" || row.status === "trialing";
  return new Date(row.current_period_end).getTime() > now.getTime();
}

async function lockUser(query: QueryFn, userId: string): Promise<void> {
  await query(`select id from users where id = $1 for update`, [userId]);
}

async function ledgerBalance(query: QueryFn, userId: string): Promise<number> {
  const row = (
    await query<{ n: string }>(`select coalesce(sum(delta_credits), 0)::text as n from credit_ledger where user_id = $1`, [
      userId,
    ])
  )[0];
  return Number(row?.n ?? 0);
}

export async function getLatestSubscription(userId: string, query: QueryFn = sql): Promise<TradieSubscription | null> {
  return (
    (
      await query<TradieSubscription>(
        `select * from tradie_subscriptions where user_id = $1 order by updated_at desc limit 1`,
        [userId],
      )
    )[0] ?? null
  );
}

export async function getOpenSubscription(userId: string, query: QueryFn = sql): Promise<TradieSubscription | null> {
  return (
    (
      await query<TradieSubscription>(
        `select * from tradie_subscriptions
         where user_id = $1 and status = any($2::text[])
         order by updated_at desc limit 1`,
        [userId, OPEN_STATUSES],
      )
    )[0] ?? null
  );
}

export async function expireLapsedSubscription(userId: string, query?: QueryFn): Promise<TradieSubscription | null> {
  const run = async (tx: QueryFn) => {
    await lockUser(tx, userId);
    const row = await getOpenSubscription(userId, tx);
    if (!row) return getLatestSubscription(userId, tx);
    if (subscriptionIsCurrentlyActive(row) || row.status === "incomplete") return row;
    await expireRemainingMonthlyCredits(tx, row, "subscription_expired");
    await tx(
      `update tradie_subscriptions
       set status = 'canceled', period_credits_remaining = 0, updated_at = now()
       where id = $1`,
      [row.id],
    );
    return (await tx<TradieSubscription>(`select * from tradie_subscriptions where id = $1`, [row.id]))[0] ?? null;
  };
  if (query) return run(query);
  return withTransaction(run);
}

export async function refreshLiveSubscriptionForUser(userId: string): Promise<TradieSubscription | null> {
  const latest = await getLatestSubscription(userId);
  if (!latest?.stripe_subscription_id || !stripeConfigured()) return latest;
  try {
    const subscription = await retrieveSubscription(latest.stripe_subscription_id);
    const userFromStripe = subscription.metadata?.user_id;
    if (userFromStripe && userFromStripe !== userId) return latest;
    if (subscription.status === "canceled" || subscription.status === "unpaid" || subscription.status === "incomplete_expired") {
      await endSubscriptionFromStripe(subscription);
      return getLatestSubscription(userId);
    }
    const pricedPlan = planIdFromStripePrice(subscription);
    const planId = pricedPlan ?? (subscription.items?.data?.[0]?.price ? null : latest.plan_id);
    if (!planId) return latest;
    return (await upsertSubscriptionFromStripe({ userId, planId, subscription })) ?? latest;
  } catch {
    return latest;
  }
}

export async function getActiveSubscription(userId: string): Promise<TradieSubscription | null> {
  const demo = await sqlOne<{ is_demo: boolean }>(`select is_demo from users where id = $1`, [userId]);
  if (!demo || demo.is_demo) return null;
  const row = await expireLapsedSubscription(userId);
  return subscriptionIsCurrentlyActive(row) ? row : null;
}

export async function hasActiveMonthlySubscription(userId: string): Promise<boolean> {
  return Boolean(await getActiveSubscription(userId));
}

export async function planLimitsForUser(userId: string, unlimitedPack = false): Promise<PlanLimits> {
  if (unlimitedPack) return limitsForPlan(null, true);
  await refreshLiveSubscriptionForUser(userId);
  const active = await getActiveSubscription(userId);
  return limitsForPlan(active?.plan_id ?? null, false);
}

export async function startSubscriptionCheckout(input: {
  userId: string;
  planId: MonthlyPlanId;
}): Promise<{ row: TradieSubscription; previousSessionId: string | null }> {
  return withTransaction(async (query) => {
    await lockUser(query, input.userId);
    const user = (await query<{ is_demo: boolean; role: string }>(`select is_demo, role from users where id = $1`, [input.userId]))[0];
    if (!user || user.is_demo) throw new Error("Sample and demo accounts are never charged.");
    if (user.role !== "tradie" && user.role !== "admin") throw new Error("Only tradie accounts can buy a monthly plan.");
    if (!MONTHLY_PLANS_OPEN_FOR_NEW_PURCHASE) {
      throw new Error(MONTHLY_PLAN_CHECKOUT_CLOSED_MESSAGE);
    }
    const open = await getOpenSubscription(input.userId, query);
    if (open && subscriptionIsCurrentlyActive(open)) {
      throw new Error("You already have an active monthly plan. Use Manage plan to change or cancel it.");
    }
    let previousSessionId: string | null = null;
    if (open && open.status === "incomplete") {
      const ageMs = Date.now() - new Date(open.updated_at).getTime();
      if (!open.stripe_checkout_session_id && Number.isFinite(ageMs) && ageMs < 120_000) {
        throw new Error("A plan checkout is already starting. Try again in a moment.");
      }
      previousSessionId = open.stripe_checkout_session_id;
      if (previousSessionId) {
        const expired = await expireCheckoutSession(previousSessionId);
        const previous = await retrieveCheckoutSession(previousSessionId);
        if (previous.status === "complete" || previous.payment_status === "paid") {
          throw new Error("This monthly plan checkout is already paid. Refresh Manage plan.");
        }
        if (!expired || previous.status !== "expired") {
          throw new Error("The previous plan checkout could not be expired. Refresh Manage plan before trying again.");
        }
      } else if (Number.isFinite(ageMs) && ageMs < 5 * 60 * 1000) {
        throw new Error("A plan checkout is already starting. Try again in a moment.");
      }
      await query(`update tradie_subscriptions set status = 'canceled', updated_at = now() where id = $1 and status = 'incomplete'`, [
        open.id,
      ]);
    }
    const created = (
      await query<TradieSubscription>(
        `insert into tradie_subscriptions (user_id, plan_id, status)
         values ($1, $2, 'incomplete')
         returning *`,
        [input.userId, input.planId],
      )
    )[0];
    if (!created) throw new Error("Could not start plan checkout.");
    return { row: created, previousSessionId };
  });
}

export async function attachSubscriptionCheckoutSession(rowId: string, sessionId: string): Promise<boolean> {
  const updated = await sqlOne<{ id: string }>(
    `update tradie_subscriptions set stripe_checkout_session_id = $2, updated_at = now()
     where id = $1 and status = 'incomplete'
     returning id`,
    [rowId, sessionId],
  );
  return Boolean(updated);
}

export async function getSubscriptionByCheckoutSession(sessionId: string): Promise<TradieSubscription | null> {
  return sqlOne<TradieSubscription>(`select * from tradie_subscriptions where stripe_checkout_session_id = $1`, [sessionId]);
}

export async function cancelIncompleteSubscription(rowId: string): Promise<void> {
  await sql(
    `update tradie_subscriptions set status = 'canceled', updated_at = now()
     where id = $1 and status = 'incomplete'`,
    [rowId],
  );
}

async function expireRemainingMonthlyCredits(
  query: QueryFn,
  row: TradieSubscription,
  reason: string,
): Promise<void> {
  const remaining = asNumber(row.period_credits_remaining);
  if (remaining <= 0) return;
  const balance = await ledgerBalance(query, row.user_id);
  const expire = Math.min(remaining, Math.max(0, balance));
  if (expire <= 0) {
    await query(`update tradie_subscriptions set period_credits_remaining = 0, updated_at = now() where id = $1`, [row.id]);
    return;
  }
  await query(
    `insert into credit_ledger (user_id, delta_credits, reason, reference_type, reference_id)
     values ($1, $2, $3, 'subscription_expiry', $4)
     on conflict (user_id, reference_type, reference_id)
     where reference_type is not null and reference_id is not null
     do nothing`,
    [row.user_id, -expire, reason, `${row.id}:${row.current_period_end ?? "none"}:${reason}`],
  );
  await query(`update tradie_subscriptions set period_credits_remaining = 0, updated_at = now() where id = $1`, [row.id]);
}

async function clampCreditsToPlan(query: QueryFn, row: TradieSubscription, planId: MonthlyPlanId): Promise<void> {
  const plan = monthlyPlan(planId);
  if (!plan) return;
  const remaining = asNumber(row.period_credits_remaining);
  const granted = asNumber(row.period_credits_granted);
  const excess = Math.max(0, remaining - plan.credits);
  const nextRemaining = remaining - excess;
  const nextGranted = Math.max(0, granted - excess);
  if (excess > 0) {
    const balance = await ledgerBalance(query, row.user_id);
    const expire = Math.min(excess, Math.max(0, balance));
    if (expire > 0) {
      await query(
        `insert into credit_ledger (user_id, delta_credits, reason, reference_type, reference_id)
         values ($1, $2, 'subscription_downgrade', 'subscription_downgrade', $3)
         on conflict (user_id, reference_type, reference_id)
         where reference_type is not null and reference_id is not null
         do nothing`,
        [row.user_id, -expire, `${row.id}:${planId}:${row.current_period_end ?? "none"}`],
      );
    }
  }
  if (nextRemaining === remaining && nextGranted === granted) return;
  await query(
    `update tradie_subscriptions
     set period_credits_remaining = $2, period_credits_granted = $3, updated_at = now()
     where id = $1`,
    [row.id, nextRemaining, nextGranted],
  );
}

async function clampListingToPlan(query: QueryFn, userId: string, planId: MonthlyPlanId): Promise<void> {
  const advertising = (
    await query<{ id: string }>(
      `select id from credit_purchases
       where user_id = $1 and pack_id = 'advertise' and status = 'paid'
         and paid_at >= now() - interval '12 months'
       limit 1`,
      [userId],
    )
  )[0];
  if (advertising) return;
  const limits = limitsForPlan(planId);
  const profile = (await query<{ id: string; job_alert_radius_km: number | null }>(
    `select id, job_alert_radius_km from tradie_profiles where user_id = $1`,
    [userId],
  ))[0];
  if (!profile) return;
  if (limits.maxTrades != null) {
    await query(
      `delete from tradie_trades
       where tradie_id = $1
         and trade_slug not in (
           select trade_slug from tradie_trades
           where tradie_id = $1
           order by trade_slug
           limit $2
         )`,
      [profile.id, limits.maxTrades],
    );
  }
  if (limits.maxRegions != null) {
    await query(
      `delete from tradie_service_areas
       where tradie_id = $1
         and region not in (
           select region from (
             select distinct region from tradie_service_areas
             where tradie_id = $1
             order by region
             limit $2
           ) covered
         )`,
      [profile.id, limits.maxRegions],
    );
  }
  if (limits.maxAlertRadiusKm != null && profile.job_alert_radius_km != null) {
    const radius = clampAlertRadius(Number(profile.job_alert_radius_km), limits);
    if (radius !== Number(profile.job_alert_radius_km)) {
      await query(`update tradie_profiles set job_alert_radius_km = $2, updated_at = now() where id = $1`, [
        profile.id,
        radius,
      ]);
    }
  }
}

export async function consumeSubscriptionCredits(query: QueryFn, userId: string, credits: number): Promise<void> {
  if (credits <= 0) return;
  const row = await getOpenSubscription(userId, query);
  if (!row || !subscriptionIsCurrentlyActive(row)) return;
  const remaining = asNumber(row.period_credits_remaining);
  if (remaining <= 0) return;
  const used = Math.min(remaining, credits);
  await query(
    `update tradie_subscriptions
     set period_credits_remaining = period_credits_remaining - $2, updated_at = now()
     where id = $1`,
    [row.id, used],
  );
}

export async function upsertSubscriptionFromStripe(input: {
  userId: string;
  planId: MonthlyPlanId;
  subscription: StripeSubscription;
  checkoutSessionId?: string | null;
}): Promise<TradieSubscription | null> {
  const customerId = stripeObjectId(input.subscription.customer);
  return withTransaction(async (query) => {
    await lockUser(query, input.userId);
    if (customerId) {
      await query(`update users set stripe_customer_id = $2 where id = $1`, [input.userId, customerId]);
    }
    const existingByStripe = input.subscription.id
      ? (
          await query<TradieSubscription>(`select * from tradie_subscriptions where stripe_subscription_id = $1`, [
            input.subscription.id,
          ])
        )[0]
      : null;
    const existingBySession = input.checkoutSessionId
      ? (
          await query<TradieSubscription>(`select * from tradie_subscriptions where stripe_checkout_session_id = $1`, [
            input.checkoutSessionId,
          ])
        )[0]
      : null;
    const open = existingByStripe ?? existingBySession ?? (await getOpenSubscription(input.userId, query));
    if (existingBySession && existingBySession.status === "canceled") {
      const current = await getOpenSubscription(input.userId, query);
      if (current && current.id !== existingBySession.id) {
        if (subscriptionIsCurrentlyActive(current) || current.status === "incomplete") {
          await cancelStripeSubscription(input.subscription.id);
          return current;
        }
      }
    }
    if (
      open &&
      open.stripe_subscription_id &&
      open.stripe_subscription_id !== input.subscription.id &&
      subscriptionIsCurrentlyActive(open)
    ) {
      await cancelStripeSubscription(input.subscription.id);
      return null;
    }
    const status = input.subscription.status;
    if (open) {
      await query(
        `update tradie_subscriptions
         set plan_id = $2, status = $3, stripe_customer_id = coalesce($4, stripe_customer_id),
             stripe_subscription_id = $5, stripe_checkout_session_id = coalesce($6, stripe_checkout_session_id),
             cancel_at_period_end = $7, current_period_start = $8, current_period_end = $9, updated_at = now()
         where id = $1`,
        [
          open.id,
          input.planId,
          status,
          customerId,
          input.subscription.id,
          input.checkoutSessionId ?? null,
          Boolean(input.subscription.cancel_at_period_end),
          periodStartIso(input.subscription),
          periodEndIso(input.subscription),
        ],
      );
      const updated = (await query<TradieSubscription>(`select * from tradie_subscriptions where id = $1`, [open.id]))[0];
      if (updated && !subscriptionIsCurrentlyActive(updated) && status !== "incomplete" && status !== "past_due") {
        await expireRemainingMonthlyCredits(query, updated, "subscription_ended");
        await query(
          `update tradie_subscriptions set period_credits_remaining = 0, updated_at = now() where id = $1`,
          [updated.id],
        );
      } else if (updated && open.plan_id !== input.planId) {
        const previous = monthlyPlan(open.plan_id);
        const next = monthlyPlan(input.planId);
        if (previous && next && next.credits < previous.credits) {
          await clampCreditsToPlan(query, updated, input.planId);
        }
      }
      if (updated && subscriptionIsCurrentlyActive(updated)) {
        await clampListingToPlan(query, input.userId, input.planId);
      }
      return (await query<TradieSubscription>(`select * from tradie_subscriptions where id = $1`, [open.id]))[0] ?? null;
    }
    const created =
      (
        await query<TradieSubscription>(
          `insert into tradie_subscriptions (
             user_id, plan_id, status, stripe_customer_id, stripe_subscription_id, stripe_checkout_session_id,
             cancel_at_period_end, current_period_start, current_period_end
           ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
           returning *`,
          [
            input.userId,
            input.planId,
            status,
            customerId,
            input.subscription.id,
            input.checkoutSessionId ?? null,
            Boolean(input.subscription.cancel_at_period_end),
            periodStartIso(input.subscription),
            periodEndIso(input.subscription),
          ],
        )
      )[0] ?? null;
    if (created && subscriptionIsCurrentlyActive(created)) {
      await clampListingToPlan(query, input.userId, input.planId);
    }
    return created;
  });
}

export async function grantPaidSubscriptionInvoice(invoice: StripeInvoice): Promise<TradieSubscription | null> {
  if (!invoice.id || invoice.paid === false || invoice.status === "open" || invoice.status === "void") return null;
  if ((invoice.amount_paid ?? 0) <= 0 && invoice.billing_reason !== "subscription_create" && invoice.billing_reason !== "subscription_update") {
    // A zero-amount invoice can appear on trials; this marketplace does not offer trials.
    if ((invoice.amount_paid ?? 0) <= 0) return null;
  }
  const subscriptionId = subscriptionIdFromInvoice(invoice);
  if (!subscriptionId) return null;
  const stripeSub = stripeConfigured() ? await retrieveSubscription(subscriptionId) : null;
  if (!stripeSub) return null;
  const pricedPlan = planIdFromStripePrice(stripeSub);
  const planId = pricedPlan ?? (stripeSub.items?.data?.[0]?.price ? null : planIdFromStripeSubscription(stripeSub));
  const userId = stripeSub.metadata?.user_id ?? "";
  if (!planId || !userId) return null;
  const plan = monthlyPlan(planId);
  if (!plan) return null;

  const row = await upsertSubscriptionFromStripe({ userId, planId, subscription: stripeSub });
  if (!row) return null;

  return withTransaction(async (query) => {
    await lockUser(query, userId);
    const current = (await query<TradieSubscription>(`select * from tradie_subscriptions where id = $1 for update`, [row.id]))[0];
    if (!current) return null;
    const invoiceSubscriptionId = subscriptionIdFromInvoice(invoice);
    if (!invoiceSubscriptionId || current.stripe_subscription_id !== invoiceSubscriptionId) {
      return current;
    }
    const existing = (
      await query<{ id: string }>(`select id from subscription_invoice_grants where stripe_invoice_id = $1`, [invoice.id])
    )[0];
    if (existing) return current;

    const billingReason = invoice.billing_reason ?? "";
    if (billingReason === "subscription_cycle" || billingReason === "subscription_create") {
      if (billingReason === "subscription_cycle") {
        await expireRemainingMonthlyCredits(query, current, "subscription_renewal");
      }
      await query(
        `insert into subscription_invoice_grants (user_id, subscription_row_id, stripe_invoice_id, plan_id, credits)
         values ($1, $2, $3, $4, $5)`,
        [userId, current.id, invoice.id, planId, plan.credits],
      );
      await query(
        `insert into credit_ledger (user_id, delta_credits, reason, reference_type, reference_id)
         values ($1, $2, 'subscription_grant', 'subscription_invoice', $3)
         on conflict (user_id, reference_type, reference_id)
         where reference_type is not null and reference_id is not null
         do nothing`,
        [userId, plan.credits, invoice.id],
      );
      await query(
        `update tradie_subscriptions
         set period_credits_granted = $2, period_credits_remaining = $2, plan_id = $3, status = $4, updated_at = now()
         where id = $1`,
        [current.id, plan.credits, planId, stripeSub.status],
      );
    } else if (billingReason === "subscription_update") {
      const alreadyGranted = asNumber(current.period_credits_granted);
      const extra = Math.max(0, plan.credits - alreadyGranted);
      await query(
        `insert into subscription_invoice_grants (user_id, subscription_row_id, stripe_invoice_id, plan_id, credits)
         values ($1, $2, $3, $4, $5)`,
        [userId, current.id, invoice.id, planId, extra],
      );
      if (extra > 0) {
        await query(
          `insert into credit_ledger (user_id, delta_credits, reason, reference_type, reference_id)
           values ($1, $2, 'subscription_upgrade', 'subscription_invoice', $3)
           on conflict (user_id, reference_type, reference_id)
           where reference_type is not null and reference_id is not null
           do nothing`,
          [userId, extra, invoice.id],
        );
      }
      await query(
        `update tradie_subscriptions
         set plan_id = $2,
             period_credits_granted = period_credits_granted + $3,
             period_credits_remaining = period_credits_remaining + $3,
             updated_at = now()
         where id = $1`,
        [current.id, planId, extra],
      );
      const latest = (await query<TradieSubscription>(`select * from tradie_subscriptions where id = $1`, [current.id]))[0];
      if (latest) await clampCreditsToPlan(query, latest, planId);
    } else {
      await query(
        `insert into subscription_invoice_grants (user_id, subscription_row_id, stripe_invoice_id, plan_id, credits)
         values ($1, $2, $3, $4, 0)`,
        [userId, current.id, invoice.id, planId],
      );
    }
    return (await query<TradieSubscription>(`select * from tradie_subscriptions where id = $1`, [current.id]))[0] ?? null;
  });
}

export async function markSubscriptionPaymentFailed(invoice: StripeInvoice): Promise<void> {
  const subscriptionId = subscriptionIdFromInvoice(invoice);
  if (!subscriptionId) return;
  await sql(
    `update tradie_subscriptions set status = 'past_due', updated_at = now()
     where stripe_subscription_id = $1 and status in ('active', 'trialing', 'past_due')`,
    [subscriptionId],
  );
}

export async function endSubscriptionFromStripe(subscription: StripeSubscription): Promise<void> {
  const userId = subscription.metadata?.user_id;
  const planId = planIdFromStripeSubscription(subscription);
  if (userId && planId) {
    await upsertSubscriptionFromStripe({ userId, planId, subscription });
  }
  const row = await sqlOne<TradieSubscription>(`select * from tradie_subscriptions where stripe_subscription_id = $1`, [
    subscription.id,
  ]);
  if (!row) return;
  await withTransaction(async (query) => {
    await lockUser(query, row.user_id);
    const current = (await query<TradieSubscription>(`select * from tradie_subscriptions where id = $1 for update`, [row.id]))[0];
    if (!current) return;
    await expireRemainingMonthlyCredits(query, current, "subscription_ended");
    await query(
      `update tradie_subscriptions
       set status = $2, cancel_at_period_end = $3, period_credits_remaining = 0, updated_at = now()
       where id = $1`,
      [current.id, subscription.status || "canceled", Boolean(subscription.cancel_at_period_end)],
    );
  });
}

export async function syncSubscriptionCheckoutSession(sessionId: string, userId?: string): Promise<TradieSubscription | null> {
  if (!stripeConfigured()) return null;
  const session = await retrieveCheckoutSession(sessionId);
  if (session.metadata?.kind !== "tradie_subscription") return null;
  const sessionUserId = session.metadata.user_id || session.client_reference_id;
  if (!sessionUserId) return null;
  if (userId && sessionUserId !== userId) return null;
  const planId = session.metadata.plan_id ?? "";
  if (!isMonthlyPlanId(planId)) return null;
  const subscriptionId = stripeObjectId(session.subscription);
  if (!subscriptionId) return getLatestSubscription(sessionUserId);
  const subscription = await retrieveSubscription(subscriptionId);
  if (subscription.metadata?.user_id && subscription.metadata.user_id !== sessionUserId) return null;
  const stripePlan = planIdFromStripeSubscription(subscription) ?? planId;
  return upsertSubscriptionFromStripe({
    userId: sessionUserId,
    planId: stripePlan,
    subscription,
    checkoutSessionId: session.id,
  });
}

export async function handleSubscriptionWebhookEvent(event: {
  type?: string;
  data?: { object?: { id?: string } };
}): Promise<void> {
  const objectId = event.data?.object?.id;
  if (!event.type || !objectId) return;

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    await syncSubscriptionCheckoutSession(objectId);
    return;
  }
  if (event.type === "invoice.paid" || event.type === "invoice.payment_succeeded") {
    const invoice = await retrieveInvoice(objectId);
    await grantPaidSubscriptionInvoice(invoice);
    return;
  }
  if (event.type === "invoice.payment_failed") {
    const invoice = await retrieveInvoice(objectId);
    await markSubscriptionPaymentFailed(invoice);
    return;
  }
  if (event.type === "customer.subscription.updated") {
    const subscription = await retrieveSubscription(objectId);
    const userId = subscription.metadata?.user_id;
    const existing = await sqlOne<TradieSubscription>(
      `select * from tradie_subscriptions where stripe_subscription_id = $1`,
      [subscription.id],
    );
    const pricedPlan = planIdFromStripePrice(subscription);
    const planId = pricedPlan ?? (subscription.items?.data?.[0]?.price ? null : existing?.plan_id ?? null);
    if (!userId || !planId) return;
    if (subscription.status === "canceled" || subscription.status === "unpaid" || subscription.status === "incomplete_expired") {
      await endSubscriptionFromStripe(subscription);
      return;
    }
    await upsertSubscriptionFromStripe({ userId, planId, subscription });
    return;
  }
  if (event.type === "customer.subscription.deleted") {
    const subscription = await retrieveSubscription(objectId);
    await endSubscriptionFromStripe(subscription);
  }
}

export async function stripeCustomerIdForUser(userId: string): Promise<string | null> {
  const user = await sqlOne<{ stripe_customer_id: string | null }>(`select stripe_customer_id from users where id = $1`, [
    userId,
  ]);
  if (user?.stripe_customer_id) return user.stripe_customer_id;
  const row = await getLatestSubscription(userId);
  return row?.stripe_customer_id ?? null;
}

export async function applyLocalSubscriptionState(input: {
  userId: string;
  planId: MonthlyPlanId;
  status: string;
  stripeSubscriptionId: string;
  stripeCustomerId?: string | null;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd?: boolean;
}): Promise<TradieSubscription> {
  const row = await upsertSubscriptionFromStripe({
    userId: input.userId,
    planId: input.planId,
    subscription: {
      id: input.stripeSubscriptionId,
      status: input.status,
      customer: input.stripeCustomerId ?? null,
      cancel_at_period_end: Boolean(input.cancelAtPeriodEnd),
      current_period_start: Math.floor(Date.now() / 1000),
      current_period_end: Math.floor(input.currentPeriodEnd.getTime() / 1000),
      metadata: { user_id: input.userId, plan_id: input.planId, kind: "tradie_subscription" },
    },
  });
  if (!row) throw new Error("Could not store subscription.");
  return row;
}

export async function grantLocalPaidInvoice(input: {
  userId: string;
  planId: MonthlyPlanId;
  invoiceId: string;
  billingReason: string;
  amountPaid?: number;
}): Promise<TradieSubscription | null> {
  const plan = monthlyPlan(input.planId);
  if (!plan) return null;
  const row = await getOpenSubscription(input.userId);
  if (!row) return null;
  return withTransaction(async (query) => {
    await lockUser(query, input.userId);
    const current = (await query<TradieSubscription>(`select * from tradie_subscriptions where id = $1 for update`, [row.id]))[0];
    if (!current) return null;
    const existing = (
      await query<{ id: string }>(`select id from subscription_invoice_grants where stripe_invoice_id = $1`, [input.invoiceId])
    )[0];
    if (existing) return current;
    if ((input.amountPaid ?? 1) <= 0 && input.billingReason !== "subscription_update") return current;

    if (input.billingReason === "subscription_cycle") {
      await expireRemainingMonthlyCredits(query, current, "subscription_renewal");
    }
    const credits =
      input.billingReason === "subscription_update"
        ? Math.max(0, plan.credits - asNumber(current.period_credits_granted))
        : plan.credits;
    await query(
      `insert into subscription_invoice_grants (user_id, subscription_row_id, stripe_invoice_id, plan_id, credits)
       values ($1, $2, $3, $4, $5)`,
      [input.userId, current.id, input.invoiceId, input.planId, credits],
    );
    if (credits > 0) {
      await query(
        `insert into credit_ledger (user_id, delta_credits, reason, reference_type, reference_id)
         values ($1, $2, $3, 'subscription_invoice', $4)
         on conflict (user_id, reference_type, reference_id)
         where reference_type is not null and reference_id is not null
         do nothing`,
        [
          input.userId,
          credits,
          input.billingReason === "subscription_update" ? "subscription_upgrade" : "subscription_grant",
          input.invoiceId,
        ],
      );
    }
    if (input.billingReason === "subscription_update") {
      await query(
        `update tradie_subscriptions
         set plan_id = $2,
             period_credits_granted = period_credits_granted + $3,
             period_credits_remaining = period_credits_remaining + $3,
             updated_at = now()
         where id = $1`,
        [current.id, input.planId, credits],
      );
      const latest = (await query<TradieSubscription>(`select * from tradie_subscriptions where id = $1`, [current.id]))[0];
      if (latest) await clampCreditsToPlan(query, latest, input.planId);
    } else {
      await query(
        `update tradie_subscriptions
         set period_credits_granted = $2, period_credits_remaining = $2, plan_id = $3, status = 'active', updated_at = now()
         where id = $1`,
        [current.id, plan.credits, input.planId],
      );
    }
    return (await query<TradieSubscription>(`select * from tradie_subscriptions where id = $1`, [current.id]))[0] ?? null;
  });
}
