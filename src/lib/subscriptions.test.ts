import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { CREDIT_PACKS } from "./credits.ts";
import {
  MONTHLY_PLANS,
  MONTHLY_PLAN_CHECKOUT_CLOSED_MESSAGE,
  MONTHLY_PLANS_OPEN_FOR_NEW_PURCHASE,
  PAYG_BEST_PER_CREDIT,
  UNUSED_MONTHLY_CREDITS_POLICY,
  listingExceedsPlanLimits,
  limitsForPlan,
  monthlyPlan,
  planLimitedLocationMatch,
} from "./subscription-plans.ts";
import { planIdFromStripePrice, planIdFromStripeSubscription, subscriptionIsCurrentlyActive } from "./subscriptions.ts";
import { subscriptionIdFromInvoice, subscriptionPeriod, verifyStripeSignature } from "./stripe.ts";

const webhook = readFileSync(new URL("../app/api/stripe/webhook/route.ts", import.meta.url), "utf8");
const checkout = readFileSync(new URL("../app/api/subscriptions/checkout/route.ts", import.meta.url), "utf8");
const subscriptionLib = readFileSync(new URL("./subscriptions.ts", import.meta.url), "utf8");
const stripeLib = readFileSync(new URL("./stripe.ts", import.meta.url), "utf8");
const payments = readFileSync(new URL("../app/payments/page.tsx", import.meta.url), "utf8");
const pricing = readFileSync(new URL("../app/pricing/page.tsx", import.meta.url), "utf8");
const dashboard = readFileSync(new URL("../app/dashboard/page.tsx", import.meta.url), "utf8");
const managePlan = readFileSync(new URL("../components/ManagePlanPanel.tsx", import.meta.url), "utf8");
const subscriptionsApi = readFileSync(new URL("../app/api/subscriptions/route.ts", import.meta.url), "utf8");
const grow = readFileSync(new URL("../app/grow/page.tsx", import.meta.url), "utf8");
const how = readFileSync(new URL("../app/how-it-works/page.tsx", import.meta.url), "utf8");
const queries = readFileSync(new URL("./queries.ts", import.meta.url), "utf8");
const ledger = readFileSync(new URL("./credit-ledger.ts", import.meta.url), "utf8");

describe("Monthly subscription plans", () => {
  it("prices each monthly plan below the best pay-as-you-go credit rate", () => {
    const enterprise = CREDIT_PACKS.find((pack) => pack.id === "enterprise");
    assert.equal(enterprise?.perCredit, PAYG_BEST_PER_CREDIT);
    assert.deepEqual(
      MONTHLY_PLANS.map((plan) => [plan.id, plan.amountExGst, plan.amount, plan.credits, plan.maxTrades, plan.maxRegions]),
      [
        ["starter", 49, 53.9, 28, 1, 1],
        ["pro", 99, 108.9, 64, 2, 3],
        ["business", 199, 218.9, 140, 5, 8],
      ],
    );
    for (const plan of MONTHLY_PLANS) {
      assert.ok(plan.perCredit < PAYG_BEST_PER_CREDIT, plan.id);
    }
    assert.equal(monthlyPlan("pro")?.badge, "pro");
    assert.equal(monthlyPlan("pro")?.placementBoost, 1);
    assert.equal(UNUSED_MONTHLY_CREDITS_POLICY, "expire_at_renewal");
  });

  it("reads the plan period and invoice link from older and newer Stripe API versions", () => {
    const base = { id: "sub_1", status: "active", customer: "cus_1" };
    const period = { current_period_start: 100, current_period_end: 200 };
    assert.deepEqual(subscriptionPeriod({ ...base, ...period }), { start: 100, end: 200 });
    assert.deepEqual(subscriptionPeriod({ ...base, items: { data: [period] } }), { start: 100, end: 200 });
    assert.deepEqual(subscriptionPeriod(base), { start: null, end: null });
    const invoice = { id: "in_1", status: "paid" };
    assert.equal(subscriptionIdFromInvoice({ ...invoice, subscription: "sub_1" }), "sub_1");
    assert.equal(
      subscriptionIdFromInvoice({ ...invoice, parent: { subscription_details: { subscription: "sub_1" } } }),
      "sub_1",
    );
    assert.equal(subscriptionIdFromInvoice(invoice), null);
  });

  it("enforces trade and area limits only while a monthly plan is active", () => {
    assert.equal(listingExceedsPlanLimits(limitsForPlan("starter"), ["plumbing", "electrical"], ["Sydney"]), "This plan allows 1 trade. Remove extra trades, or upgrade the plan.");
    assert.equal(listingExceedsPlanLimits(limitsForPlan("starter"), ["plumbing"], ["Sydney", "Newcastle"])?.includes("service area"), true);
    assert.equal(listingExceedsPlanLimits(limitsForPlan("pro"), ["plumbing", "electrical"], ["Sydney", "Newcastle", "Wollongong"]), null);
    assert.equal(listingExceedsPlanLimits(limitsForPlan(null), ["plumbing", "electrical", "roofing"], ["Sydney", "Perth"]), null);
    assert.equal(limitsForPlan("business").badge, "business");
    assert.equal(limitsForPlan(null, true).placementBoost, 3);
    assert.equal(planLimitedLocationMatch(limitsForPlan("starter"), ["Sydney"], { region: "Perth", country: "Australia" }), false);
    assert.equal(planLimitedLocationMatch(limitsForPlan("starter"), ["Sydney"], { region: "Sydney", country: "Australia" }), true);
    assert.equal(planLimitedLocationMatch(limitsForPlan(null), ["Sydney"], { region: "Perth", country: "Australia" }), null);
  });

  it("treats cancelled plans as active only until the paid period ends", () => {
    const future = new Date(Date.now() + 86400000).toISOString();
    const past = new Date(Date.now() - 86400000).toISOString();
    assert.equal(subscriptionIsCurrentlyActive({ status: "active", current_period_end: future }), true);
    assert.equal(subscriptionIsCurrentlyActive({ status: "past_due", current_period_end: future }), true);
    assert.equal(subscriptionIsCurrentlyActive({ status: "canceled", current_period_end: future }), false);
    assert.equal(subscriptionIsCurrentlyActive({ status: "active", current_period_end: past }), false);
  });

  it("rejects unsigned Stripe webhooks and never trusts a client-sent price", () => {
    assert.equal(verifyStripeSignature("{}", null), false);
    const secret = "whsec_test_secret";
    process.env.STRIPE_WEBHOOK_SECRET = secret;
    const body = '{"id":"evt_test"}';
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const signature = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
    assert.equal(verifyStripeSignature(body, `t=${timestamp},v1=${signature}`), true);
    assert.equal(verifyStripeSignature(body, `t=${timestamp},v1=deadbeef`), false);
    assert.match(webhook, /verifyStripeSignature/);
    assert.match(webhook, /invoice\.paid/);
    assert.match(webhook, /handleSubscriptionWebhookEvent/);
    assert.match(webhook, /customer\.subscription\.deleted/);
    assert.match(subscriptionLib, /grantPaidSubscriptionInvoice/);
    assert.match(checkout, /isMonthlyPlanId\(planId\)/);
    assert.doesNotMatch(checkout, /body\.amount/);
    assert.doesNotMatch(checkout, /body\.price/);
    assert.match(checkout, /user\.is_demo/);
    assert.match(checkout, /MONTHLY_PLANS_OPEN_FOR_NEW_PURCHASE/);
    assert.match(checkout, /MONTHLY_PLAN_CHECKOUT_CLOSED_MESSAGE/);
    assert.match(checkout, /expireCheckoutSession/);
    assert.match(checkout, /previousSessionId/);
    assert.match(checkout, /stripePriceIdForPlan/);
    assert.match(checkout, /monthlyPlanAmountCents/);
    assert.match(subscriptionLib, /cancelStripeSubscription/);
    assert.match(subscriptionLib, /current\.stripe_subscription_id !== invoiceSubscriptionId/);
    assert.match(subscriptionLib, /A plan checkout is already starting/);
    assert.match(subscriptionLib, /MONTHLY_PLANS_OPEN_FOR_NEW_PURCHASE/);
    assert.match(checkout, /previous plan checkout is still open/);
    assert.match(queries, /planLimitedLocationMatch/);
    assert.match(subscriptionLib, /planIdFromStripePrice/);
    assert.match(subscriptionLib, /subscription_downgrade/);
    assert.match(webhook, /customer\.subscription\.updated/);
  });

  it("re-derives the plan from the Stripe price and ignores stale metadata", () => {
    process.env.STRIPE_PRICE_STARTER = "price_starter";
    process.env.STRIPE_PRICE_PRO = "price_pro";
    process.env.STRIPE_PRICE_BUSINESS = "price_business";
    assert.equal(
      planIdFromStripePrice({
        id: "sub_1",
        status: "active",
        customer: "cus_1",
        metadata: { plan_id: "business" },
        items: { data: [{ price: { id: "price_starter", unit_amount: 5390 } }] },
      }),
      "starter",
    );
    assert.equal(
      planIdFromStripeSubscription({
        id: "sub_1",
        status: "active",
        customer: "cus_1",
        metadata: { plan_id: "business" },
        items: { data: [{ price: { id: "price_unknown", unit_amount: 5390 } }] },
      }),
      "starter",
    );
    assert.equal(
      planIdFromStripePrice({
        id: "sub_fx",
        status: "active",
        customer: "cus_1",
        metadata: { plan_id: "business" },
        items: {
          data: [
            {
              price: {
                id: "price_fx_starter",
                unit_amount: 1200,
                currency: "kes",
                product: { metadata: { plan_id: "starter" } },
              },
            },
          ],
        },
      }),
      "starter",
    );
  });

  it("closes monthly plans to new purchases while keeping existing subscriber management", () => {
    assert.equal(MONTHLY_PLANS_OPEN_FOR_NEW_PURCHASE, false);
    assert.match(MONTHLY_PLAN_CHECKOUT_CLOSED_MESSAGE, /no longer available for new purchases/);
    assert.doesNotMatch(payments, /MonthlyPlans/);
    assert.match(payments, /SubscriptionReturnConfirm/);
    assert.match(payments, /canViewTradiePricing/);
    assert.doesNotMatch(pricing, /MONTHLY_PLANS/);
    assert.doesNotMatch(pricing, /Monthly plans<\/h2>/);
    assert.match(dashboard, /ManagePlanPanel/);
    assert.match(managePlan, /\/api\/subscriptions\/portal/);
    assert.doesNotMatch(managePlan, /\/payments#monthly-plans/);
    assert.match(subscriptionsApi, /purchasableMonthlyPlans/);
    assert.doesNotMatch(grow, /\$49|\$99|\$199/);
    assert.doesNotMatch(how, /\$49|\$99|\$199/);
    assert.match(queries, /placement_rank desc/);
    assert.match(queries, /subscription_plan/);
    assert.match(queries, /coveredTradeSql/);
    assert.match(subscriptionLib, /clampListingToPlan/);
    assert.match(stripeLib, /expand\[\]=items.data.price/);
    assert.match(stripeLib, /expand\[\]=items.data.price.product/);
    assert.match(subscriptionLib, /refreshLiveSubscriptionForUser/);
    assert.match(ledger, /hasActiveMonthlySubscription/);
    assert.match(ledger, /consumeSubscriptionCredits/);
  });
});

describe("Subscription credit grants", () => {
  it("rejects a new monthly plan checkout", async () => {
    if (process.env.DATABASE_URL || process.env.POSTGRES_URL) {
      return;
    }
    const { sqlOne } = await import("./db.ts");
    const email = `sub-closed-${Date.now()}@example.test`;
    const user = await sqlOne<{ id: string }>(
      `insert into users (email, password_hash, name, role, is_demo)
       values ($1, 'x', 'Closed Plan', 'tradie', false)
       returning id`,
      [email],
    );
    assert.ok(user?.id);
    const { startSubscriptionCheckout } = await import("./subscriptions.ts");
    await assert.rejects(
      () => startSubscriptionCheckout({ userId: user!.id, planId: "starter" }),
      (error: unknown) => error instanceof Error && error.message === MONTHLY_PLAN_CHECKOUT_CLOSED_MESSAGE,
    );
  });

  it("grants, renews, and expires monthly credits idempotently", async () => {
    if (process.env.DATABASE_URL || process.env.POSTGRES_URL) {
      return;
    }
    const { sql, sqlOne } = await import("./db.ts");
    const email = `sub-test-${Date.now()}@example.test`;
    const user = await sqlOne<{ id: string }>(
      `insert into users (email, password_hash, name, role, is_demo)
       values ($1, 'x', 'Sub Test', 'tradie', false)
       returning id`,
      [email],
    );
    assert.ok(user?.id);
    const demo = await sqlOne<{ id: string }>(
      `insert into users (email, password_hash, name, role, is_demo)
       values ($1, 'x', 'Demo Sub', 'tradie', true)
       returning id`,
      [`demo-${email}`],
    );
    const { applyLocalSubscriptionState, grantLocalPaidInvoice, expireLapsedSubscription, getActiveSubscription } =
      await import("./subscriptions.ts");
    const { getCreditBalance, spendCredits } = await import("./credit-ledger.ts");

    await applyLocalSubscriptionState({
      userId: user!.id,
      planId: "starter",
      status: "active",
      stripeSubscriptionId: `sub_test_${Date.now()}`,
      currentPeriodEnd: new Date(Date.now() + 7 * 86400000),
    });
    const first = await grantLocalPaidInvoice({
      userId: user!.id,
      planId: "starter",
      invoiceId: `in_test_${Date.now()}`,
      billingReason: "subscription_create",
      amountPaid: 5390,
    });
    assert.equal(Number(first?.period_credits_remaining), 28);
    assert.equal(await getCreditBalance(user!.id), 28);

    const invoiceId = (await sqlOne<{ stripe_invoice_id: string }>(
      `select stripe_invoice_id from subscription_invoice_grants where user_id = $1 order by created_at asc limit 1`,
      [user!.id],
    ))!.stripe_invoice_id;
    await grantLocalPaidInvoice({
      userId: user!.id,
      planId: "starter",
      invoiceId,
      billingReason: "subscription_create",
      amountPaid: 5390,
    });
    assert.equal(await getCreditBalance(user!.id), 28);

    await spendCredits(sql, {
      userId: user!.id,
      credits: 8,
      reason: "test_spend",
      referenceType: "test",
      referenceId: `spend-${user!.id}`,
    });
    assert.equal(await getCreditBalance(user!.id), 20);

    await grantLocalPaidInvoice({
      userId: user!.id,
      planId: "starter",
      invoiceId: `in_renew_${Date.now()}`,
      billingReason: "subscription_cycle",
      amountPaid: 5390,
    });
    assert.equal(await getCreditBalance(user!.id), 28);

    await applyLocalSubscriptionState({
      userId: user!.id,
      planId: "business",
      status: "active",
      stripeSubscriptionId: (await sqlOne<{ stripe_subscription_id: string }>(
        `select stripe_subscription_id from tradie_subscriptions where user_id = $1`,
        [user!.id],
      ))!.stripe_subscription_id,
      currentPeriodEnd: new Date(Date.now() + 7 * 86400000),
    });
    await grantLocalPaidInvoice({
      userId: user!.id,
      planId: "business",
      invoiceId: `in_upgrade_${Date.now()}`,
      billingReason: "subscription_update",
      amountPaid: 21890,
    });
    assert.equal(await getCreditBalance(user!.id), 140);

    await applyLocalSubscriptionState({
      userId: user!.id,
      planId: "starter",
      status: "active",
      stripeSubscriptionId: (await sqlOne<{ stripe_subscription_id: string }>(
        `select stripe_subscription_id from tradie_subscriptions where user_id = $1`,
        [user!.id],
      ))!.stripe_subscription_id,
      currentPeriodEnd: new Date(Date.now() + 7 * 86400000),
    });
    const afterDowngrade = await grantLocalPaidInvoice({
      userId: user!.id,
      planId: "starter",
      invoiceId: `in_downgrade_${Date.now()}`,
      billingReason: "subscription_update",
      amountPaid: 0,
    });
    assert.equal(afterDowngrade?.plan_id, "starter");
    assert.equal(Number(afterDowngrade?.period_credits_remaining) <= 28, true);
    assert.equal(Number(afterDowngrade?.period_credits_granted) <= 28, true);
    assert.equal((await getCreditBalance(user!.id)) <= 28, true);

    await applyLocalSubscriptionState({
      userId: user!.id,
      planId: "business",
      status: "active",
      stripeSubscriptionId: (await sqlOne<{ stripe_subscription_id: string }>(
        `select stripe_subscription_id from tradie_subscriptions where user_id = $1`,
        [user!.id],
      ))!.stripe_subscription_id,
      currentPeriodEnd: new Date(Date.now() + 7 * 86400000),
    });
    const reupgrade = await grantLocalPaidInvoice({
      userId: user!.id,
      planId: "business",
      invoiceId: `in_reupgrade_${Date.now()}`,
      billingReason: "subscription_update",
      amountPaid: 21890,
    });
    assert.equal(reupgrade?.plan_id, "business");
    assert.equal(Number(reupgrade?.period_credits_remaining), 140);
    assert.equal(await getCreditBalance(user!.id), 140);

    await spendCredits(sql, {
      userId: user!.id,
      credits: 120,
      reason: "test_spend",
      referenceType: "test",
      referenceId: `spend-reupgrade-${user!.id}`,
    });
    assert.equal(await getCreditBalance(user!.id), 20);
    await applyLocalSubscriptionState({
      userId: user!.id,
      planId: "starter",
      status: "active",
      stripeSubscriptionId: (await sqlOne<{ stripe_subscription_id: string }>(
        `select stripe_subscription_id from tradie_subscriptions where user_id = $1`,
        [user!.id],
      ))!.stripe_subscription_id,
      currentPeriodEnd: new Date(Date.now() + 7 * 86400000),
    });
    const spentDowngrade = await grantLocalPaidInvoice({
      userId: user!.id,
      planId: "starter",
      invoiceId: `in_spent_downgrade_${Date.now()}`,
      billingReason: "subscription_update",
      amountPaid: 0,
    });
    assert.equal(Number(spentDowngrade?.period_credits_remaining), 20);
    assert.equal(Number(spentDowngrade?.period_credits_granted), 140);
    await applyLocalSubscriptionState({
      userId: user!.id,
      planId: "business",
      status: "active",
      stripeSubscriptionId: (await sqlOne<{ stripe_subscription_id: string }>(
        `select stripe_subscription_id from tradie_subscriptions where user_id = $1`,
        [user!.id],
      ))!.stripe_subscription_id,
      currentPeriodEnd: new Date(Date.now() + 7 * 86400000),
    });
    const spentReupgrade = await grantLocalPaidInvoice({
      userId: user!.id,
      planId: "business",
      invoiceId: `in_spent_reupgrade_${Date.now()}`,
      billingReason: "subscription_update",
      amountPaid: 21890,
    });
    assert.equal(Number(spentReupgrade?.period_credits_remaining), 20);
    assert.equal(await getCreditBalance(user!.id), 20);

    await applyLocalSubscriptionState({
      userId: user!.id,
      planId: "starter",
      status: "canceled",
      stripeSubscriptionId: (await sqlOne<{ stripe_subscription_id: string }>(
        `select stripe_subscription_id from tradie_subscriptions where user_id = $1`,
        [user!.id],
      ))!.stripe_subscription_id,
      currentPeriodEnd: new Date(Date.now() - 1000),
    });
    await expireLapsedSubscription(user!.id);
    assert.equal(await getActiveSubscription(user!.id), null);
    assert.equal(await getCreditBalance(user!.id), 0);

    assert.equal(await getActiveSubscription(demo!.id), null);
  });
});
