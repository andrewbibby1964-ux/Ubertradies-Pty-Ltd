"use client";

import { useCallback, useEffect, useState } from "react";
import { monthlyPlan } from "@/lib/subscription-plans";
import { useI18n } from "./I18nProvider";

type Payload = {
  demo?: boolean;
  active?: boolean;
  advertising?: boolean;
  subscription?: {
    plan_id: string;
    status: string;
    cancel_at_period_end: boolean;
    current_period_end: string | null;
    period_credits_remaining: string | number;
    stripe_subscription_id?: string | null;
  } | null;
};

export function ManagePlanPanel({ demo = false }: { demo?: boolean }) {
  const { t } = useI18n();
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/subscriptions");
    const payload = (await res.json()) as Payload;
    if (res.ok) setData(payload);
  }, []);

  useEffect(() => {
    if (demo) return;
    load().catch(() => undefined);
  }, [demo, load]);

  async function openPortal() {
    setBusy(true);
    setError("");
    const res = await fetch("/api/subscriptions/portal", { method: "POST" });
    const payload = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(payload.error || t("recommendationError"));
      return;
    }
    window.location.href = payload.url;
  }

  if (demo) {
    return (
      <section className="card p-5 mt-6">
        <h2 className="text-2xl">{t("managePlanTitle")}</h2>
        <p className="muted mt-2 leading-7">{t("demoNeverCharged")}</p>
      </section>
    );
  }

  const plan = data?.subscription?.plan_id ? monthlyPlan(data.subscription.plan_id) : null;
  const hasExistingPlan = Boolean(data?.active || data?.subscription?.stripe_subscription_id);
  if (!data || (!hasExistingPlan && !data.advertising)) {
    return null;
  }

  const periodEnd = data.subscription?.current_period_end
    ? new Date(data.subscription.current_period_end).toLocaleDateString("en-AU")
    : "";

  return (
    <section className="card p-5 mt-6">
      <h2 className="text-2xl">{t("managePlanTitle")}</h2>
      <p className="muted mt-2 leading-7">{t("managePlanLead")}</p>
      {error ? <p className="notice mt-3">{error}</p> : null}
      {data.advertising ? <p className="mt-3 font-medium">{t("advertisingActive")}</p> : null}
      {data.active && plan ? (
        <div className="mt-3 grid gap-1">
          <p className="font-medium">
            {plan.name} · {t("monthlyPlanCurrent")}
          </p>
          <p>{t("managePlanCreditsLeft", { credits: Number(data.subscription?.period_credits_remaining ?? 0) })}</p>
          {periodEnd ? <p>{t("managePlanRenews", { date: periodEnd })}</p> : null}
          {data.subscription?.cancel_at_period_end ? <p>{t("managePlanCancels")}</p> : null}
          {data.subscription?.status === "past_due" ? <p className="notice">{t("managePlanPastDue")}</p> : null}
        </div>
      ) : hasExistingPlan ? (
        <p className="mt-3">{t("managePlanNone")}</p>
      ) : null}
      {data.subscription?.stripe_subscription_id || data.active ? (
        <div className="mt-4 flex flex-wrap gap-3">
          <button className="btn btn-ghost" type="button" disabled={busy} onClick={() => openPortal()}>
            {t("managePlanPortal")}
          </button>
        </div>
      ) : null}
    </section>
  );
}
