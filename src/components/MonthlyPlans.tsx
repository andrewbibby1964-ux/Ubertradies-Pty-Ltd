"use client";

import { useCallback, useEffect, useState } from "react";
import { ADVERTISING_PLAN } from "@/lib/credits";
import { MONTHLY_PLANS, PAYG_BEST_PER_CREDIT, type MonthlyPlanId } from "@/lib/subscription-plans";
import { CHECKOUT_NOT_STARTED, PAYMENT_NOT_CONFIRMED } from "@/lib/payment-messages";
import { useCurrency } from "./CurrencyProvider";
import { useI18n } from "./I18nProvider";

type SubscriptionPayload = {
  signedIn: boolean;
  demo?: boolean;
  active?: boolean;
  advertising?: boolean;
  subscription?: {
    plan_id: string;
    status: string;
    cancel_at_period_end: boolean;
    current_period_end: string | null;
    period_credits_remaining: string | number;
  } | null;
};

export function MonthlyPlans({ stripeReady }: { stripeReady: boolean }) {
  const { t } = useI18n();
  const { currency, formatAud } = useCurrency();
  const [data, setData] = useState<SubscriptionPayload | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/subscriptions");
    const payload = (await res.json()) as SubscriptionPayload;
    if (res.ok) setData(payload);
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("subscription_session_id");
    if (!sessionId) return;
    fetch("/api/subscriptions/confirm", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId }),
    })
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) setError(payload.error || PAYMENT_NOT_CONFIRMED);
        else await load();
      })
      .catch(() => setError(PAYMENT_NOT_CONFIRMED));
  }, [load]);

  async function subscribe(planId: MonthlyPlanId) {
    setError("");
    setBusy(planId);
    try {
      const res = await fetch("/api/subscriptions/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ planId, currency }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setError(payload.error || CHECKOUT_NOT_STARTED);
        return;
      }
      window.location.href = payload.url;
    } catch {
      setError(CHECKOUT_NOT_STARTED);
    } finally {
      setBusy("");
    }
  }

  const currentPlan = data?.active ? data.subscription?.plan_id : null;

  return (
    <section className="card p-6" id="monthly-plans">
      <h2 className="text-2xl">{t("monthlyPlansTitle")}</h2>
      <p className="muted mt-2 leading-7">{t("monthlyPlansLead")}</p>
      {error ? <p className="notice mt-3">{error}</p> : null}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left">
              <th className="py-2 pr-3">Plan</th>
              <th className="py-2 pr-3">Price</th>
              <th className="py-2 pr-3">Credits</th>
              <th className="py-2 pr-3">Per credit</th>
              <th className="py-2 pr-3">Trades</th>
              <th className="py-2">Area</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-[var(--line)]">
              <td className="py-2 pr-3">{t("monthlyPlanPayg")}</td>
              <td className="py-2 pr-3">Packs from {formatAud(5)}</td>
              <td className="py-2 pr-3">Buy as needed</td>
              <td className="py-2 pr-3">From {formatAud(PAYG_BEST_PER_CREDIT)}</td>
              <td className="py-2 pr-3">As listed</td>
              <td className="py-2">As listed</td>
            </tr>
            {MONTHLY_PLANS.map((plan) => (
              <tr key={plan.id} className="border-t border-[var(--line)]">
                <td className="py-2 pr-3 font-medium">{plan.name}</td>
                <td className="py-2 pr-3">{t("monthlyPlanPrice", { price: formatAud(plan.amountExGst) })}</td>
                <td className="py-2 pr-3">{plan.credits}</td>
                <td className="py-2 pr-3">{formatAud(plan.perCredit)}</td>
                <td className="py-2 pr-3">{plan.maxTrades}</td>
                <td className="py-2">
                  {plan.id === "starter"
                    ? t("monthlyPlanLocalArea")
                    : plan.id === "pro"
                      ? t("monthlyPlanWiderArea")
                      : t("monthlyPlanWidestArea")}
                </td>
              </tr>
            ))}
            <tr className="border-t border-[var(--line)]">
              <td className="py-2 pr-3">{t("monthlyPlanUnlimited")}</td>
              <td className="py-2 pr-3">{formatAud(ADVERTISING_PLAN.amountExGst)} + GST / 12 months</td>
              <td className="py-2 pr-3">Unlimited</td>
              <td className="py-2 pr-3">—</td>
              <td className="py-2 pr-3">As listed</td>
              <td className="py-2">Unlimited</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="grid-cards mt-5">
        {MONTHLY_PLANS.map((plan) => (
          <article key={plan.id} className="card p-5">
            <p className="text-sm font-semibold text-[var(--forest)]">{plan.name}</p>
            <h3 className="text-2xl mt-1">{t("monthlyPlanPrice", { price: formatAud(plan.amountExGst) })}</h3>
            <p className="mt-2">{t("monthlyPlanCredits", { credits: plan.credits })}</p>
            <p className="muted text-sm mt-1">
              {plan.maxTrades === 1
                ? t("monthlyPlanTrades", { count: plan.maxTrades })
                : t("monthlyPlanTradesPlural", { count: plan.maxTrades })}
              {" · "}
              {plan.id === "starter"
                ? t("monthlyPlanLocalArea")
                : plan.id === "pro"
                  ? t("monthlyPlanWiderArea")
                  : t("monthlyPlanWidestArea")}
            </p>
            {plan.badge === "pro" ? <p className="muted text-sm mt-1">{t("monthlyPlanProBadge")}</p> : null}
            {plan.badge === "business" ? <p className="muted text-sm mt-1">{t("monthlyPlanBusinessBadge")}</p> : null}
            <p className="muted text-sm mt-1">Checkout {formatAud(plan.amount)} including GST.</p>
            {currentPlan === plan.id ? (
              <p className="mt-4 font-medium">{t("monthlyPlanCurrent")}</p>
            ) : (
              <button
                className="btn btn-primary mt-4"
                type="button"
                disabled={!data?.signedIn || Boolean(data.demo) || !stripeReady || Boolean(data.active) || busy === plan.id}
                onClick={() => subscribe(plan.id)}
              >
                {busy === plan.id ? t("startingCheckout") : t("monthlyPlanSubscribe")}
              </button>
            )}
          </article>
        ))}
        <article className="card p-5">
          <p className="text-sm font-semibold text-[var(--forest)]">{t("monthlyPlanUnlimited")}</p>
          <h3 className="text-2xl mt-1">{formatAud(ADVERTISING_PLAN.amountExGst)} + GST / 12 months</h3>
          <p className="muted mt-2 leading-7">{t("monthlyPlanUnlimitedNote")}</p>
        </article>
      </div>
    </section>
  );
}
