"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ADVERTISING_PLAN,
  CREDIT_PACKS,
  FEE_TIERS,
  YEARLY_LEAD_PACKS,
  type CreditPackId,
  type FeeTierId,
} from "@/lib/credits";
import type { MessageKey } from "@/lib/i18n/dictionaries";
import { OPERATOR } from "@/lib/entity";
import { CurrencySelector } from "./CurrencySelector";
import { useCurrency } from "./CurrencyProvider";
import { useI18n } from "./I18nProvider";
import { FREE_LISTING_COPY } from "@/lib/i18n/free-listings";
import { CHECKOUT_NOT_STARTED, PAYMENT_NOT_CONFIRMED } from "@/lib/payment-messages";

type LedgerEntry = {
  id: string;
  delta_credits: number;
  reason: string;
  created_at: string;
};

type CreditsPayload = {
  signedIn: boolean;
  demo?: boolean;
  advertising?: boolean;
  balance: number | null;
  ledger: LedgerEntry[];
  stripeReady: boolean;
  webhookReady: boolean;
};

export function CreditsHub({
  stripeReady,
  webhookReady,
  customerOnly = false,
}: {
  stripeReady: boolean;
  webhookReady: boolean;
  customerOnly?: boolean;
}) {
  const { t, locale } = useI18n();
  const { currency, formatAud, asOf } = useCurrency();
  const [data, setData] = useState<CreditsPayload | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyPack, setBusyPack] = useState("");
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/credits");
    const payload = (await res.json()) as CreditsPayload & { error?: string };
    if (!res.ok) {
      setError(payload.error || t("recommendationError"));
      setLoaded(true);
      return;
    }
    setData(payload);
    setLoaded(true);
  }, [t]);

  useEffect(() => {
    load().catch(() => setError(t("recommendationError")));
  }, [load, t]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    if (params.get("checkout") === "cancelled") {
      setNotice(t("checkoutCancelled"));
    }
    if (!sessionId) return;
    fetch("/api/credits/confirm", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId }),
    })
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) setError(payload.error || PAYMENT_NOT_CONFIRMED);
        else {
          setNotice(t("creditPaid"));
          await load();
        }
      })
      .catch(() => setError(PAYMENT_NOT_CONFIRMED));
  }, [load, t]);

  async function buyPack(packId: string) {
    setError("");
    setNotice("");
    setBusyPack(packId);
    try {
      const res = await fetch("/api/credits/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ packId, currency }),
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
      setBusyPack("");
    }
  }

  return (
    <div className="grid gap-6">
      <div className="card p-6 grid gap-4 leading-7">
        <p>
          {stripeReady
            ? t("stripeConnected", { entity: OPERATOR.legalName, abn: OPERATOR.abn, acn: OPERATOR.acn })
            : t("stripeNotConnected")}
        </p>
        <p>
          {t("platformFeesPaidTo", { entity: OPERATOR.legalName })}
        </p>
        <p>
          {webhookReady ? t("webhookConnected") : t("webhookNotConnected")}
        </p>
        {customerOnly ? (
          <p>{t("sampleNeverCharged")}</p>
        ) : (
          <>
            <p>
              {t("advertiseLeadCopy", {
                exGst: formatAud(ADVERTISING_PLAN.amountExGst),
                incGst: formatAud(ADVERTISING_PLAN.amount),
              })}{" "}
              {t("paymentsAnyCurrency")} {t("currencyDailyRate", { date: asOf, base: formatAud(ADVERTISING_PLAN.amount) })}{" "}
              {t("sampleNeverCharged")}
            </p>
            <p>{t("liveTradingBody")}</p>
          </>
        )}
      </div>

      {customerOnly ? null : (
        <>
      <section className="card p-6">
        <h2 className="text-2xl">{t("tradeLeadModel")}</h2>
        <p className="muted mt-2 leading-7">
          {t("tradeLeadModelBody")}
        </p>
      </section>

      <section className="card p-6">
        <h2 className="text-2xl">{t("directoryModel")}</h2>
        <p className="muted mt-2 leading-7">
          {t("directoryModelBody")}
        </p>
      </section>

      <section className="card p-6">
        <h2 className="text-2xl">{t("advertisingPlan")}</h2>
        <p className="muted mt-2 leading-7">
          {t("advertisingPlanBody", {
            exGst: formatAud(ADVERTISING_PLAN.amountExGst),
            incGst: formatAud(ADVERTISING_PLAN.amount),
          })}
        </p>
        {data?.advertising ? (
          <p className="mt-4 font-medium">{t("advertisingActive")}</p>
        ) : (
          <button
            className="btn btn-primary mt-4"
            type="button"
            disabled={!data?.signedIn || Boolean(data.demo) || !stripeReady || busyPack === ADVERTISING_PLAN.id}
            onClick={() => buyPack(ADVERTISING_PLAN.id)}
          >
            {busyPack === ADVERTISING_PLAN.id
              ? t("startingCheckout")
              : t("advertiseFor", { price: formatAud(ADVERTISING_PLAN.amountExGst) })}
          </button>
        )}
      </section>

      <section className="card p-6">
        <h2 className="text-2xl">{t("yearlyPacksTitle")}</h2>
        <p className="muted mt-2 leading-7">{t("yearlyPacksLead")}</p>
        <p className="mt-2 leading-7">{t("leadPackBuyerDiscountNote")}</p>
        <p className="mt-2 leading-7">{t("quotePriorityNote")}</p>
        <ol className="mt-3 grid gap-2 leading-7">
          <li>{t("priorityWindowStep1")}</li>
          <li>{t("priorityWindowStep2")}</li>
          <li>{t("priorityWindowStep3")}</li>
        </ol>
        <div className="grid-cards mt-4">
          {YEARLY_LEAD_PACKS.map((pack) => (
            <article key={pack.id} className="card p-5">
              <p className="text-sm font-semibold text-[var(--forest)]">{packLabel(pack.id, t)}</p>
              <h3 className="text-2xl mt-1">{pack.credits}</h3>
              <p className="mt-2 text-xl">{t("yearlyPackPrice", { price: pack.amountExGst })}</p>
              <p className="muted text-sm mt-1">
                {t("yearlyPackCredits", { credits: pack.credits })} · {t("yearlyPackUnlimitedPostcodes")}
              </p>
              <p className="muted text-sm mt-1">{t("yearlyPackCheckout", { price: formatAud(pack.amount) })}</p>
              <button
                className="btn btn-primary mt-4"
                type="button"
                disabled={!data?.signedIn || Boolean(data.demo) || !stripeReady || busyPack === pack.id}
                onClick={() => buyPack(pack.id)}
              >
                {busyPack === pack.id ? t("startingCheckout") : t("buyWithStripe", { currency })}
              </button>
            </article>
          ))}
        </div>
      </section>
        </>
      )}

      <section className="card p-6">
        <h2 className="text-2xl">{t("feeSchedule")}</h2>
        <p className="muted mt-2 leading-7">
          {t("feeScheduleLead", { currency })} {t("oneCreditIs", { price: formatAud(5) })}
          {customerOnly ? null : <> {t("leadDecayNote")}</>}
        </p>
        <div className="mt-4 grid gap-3">
          {(customerOnly ? FEE_TIERS.filter((tier) => tier.id === "customer") : FEE_TIERS).map((tier) => (
            <article key={tier.id} className="border border-[var(--line)] rounded-xl p-4">
              <p className="font-semibold">{feeTierLabel(tier.id, t)}</p>
              <p className="mt-1">
                {tier.credits === 0 ? (
                  FREE_LISTING_COPY[locale].free
                ) : (
                  <>
                    {tier.credits} ({formatAud(tier.unitAmount)})
                  </>
                )}{" "}
                · {feeTierAction(tier.id, t)}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="card p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl">{customerOnly ? t("customerCreditsTitle") : t("payPerLeadOrPack")}</h2>
            <p className="muted mt-2">
              {customerOnly ? t("customerCreditsLead") : t("payPerLeadLead", { entity: OPERATOR.legalName })}
            </p>
          </div>
          <CurrencySelector />
        </div>
        {!loaded ? (
          <p className="mt-4 muted">{t("checkingBalance")}</p>
        ) : data?.signedIn ? (
          <p className="mt-4 font-medium">
            {data.demo
              ? t("demoNeverCharged")
              : t("creditBalance", { balance: data.balance ?? 0 })}
          </p>
        ) : (
          <p className="mt-4">
            <Link href="/login">{t("formSignIn")}</Link> {t("signInToBuy")}
          </p>
        )}
        {(
          (customerOnly
            ? ([["credit", t("otherCreditPacks")]] as const)
            : ([
                ["lead", t("packLead")],
                ["quote", t("quotePacks")],
                ["credit", t("otherCreditPacks")],
              ] as const))
        ).map(([group, heading]) => (
          <div key={group} className="mt-5">
            <h3 className="text-xl">{heading}</h3>
            <div className="grid-cards mt-3">
              {CREDIT_PACKS.filter((pack) => pack.group === group).map((pack) => (
                <article key={pack.id} className="card p-5">
                  <p className="text-sm font-semibold text-[var(--forest)]">{packLabel(pack.id, t)}</p>
                  <h3 className="text-2xl mt-1">{pack.credits}</h3>
                  <p className="mt-2 text-xl">{formatAud(pack.amount)}</p>
                  <p className="muted text-sm mt-1">
                    {pack.group === "lead"
                      ? t("oneTradeLead")
                      : pack.group === "quote"
                        ? t("tradeQuotes", { count: pack.credits / 2 })
                        : t("perCredit", { price: formatAud(pack.perCredit) })}
                  </p>
                  <button
                    className="btn btn-primary mt-4"
                    type="button"
                    disabled={!data?.signedIn || Boolean(data.demo) || !stripeReady || busyPack === pack.id}
                    onClick={() => buyPack(pack.id)}
                  >
                    {busyPack === pack.id ? t("startingCheckout") : t("buyWithStripe", { currency })}
                  </button>
                </article>
              ))}
            </div>
          </div>
        ))}
        {data?.ledger?.length ? (
          <div className="mt-6">
            <h3 className="text-xl">{t("recentCreditActivity")}</h3>
            <ul className="mt-3 grid gap-2 text-sm">
              {data.ledger.map((entry) => (
                <li key={entry.id} className="flex justify-between gap-3 border-b border-[var(--line)] py-2">
                  <span>{entry.reason.replaceAll("_", " ")}</span>
                  <span>
                    {entry.delta_credits > 0 ? "+" : ""}
                    {entry.delta_credits}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {notice ? <p className="mt-4 text-sm text-[var(--forest)]">{notice}</p> : null}
        {error ? <p className="mt-4 text-sm text-red-700">{error}</p> : null}
      </section>
    </div>
  );
}

function feeTierLabel(id: FeeTierId, t: (key: MessageKey) => string) {
  switch (id) {
    case "customer":
      return t("feeCustomers");
    case "tradie":
      return t("feeTradies");
    case "professional":
      return t("feeProfessionals");
    case "educator":
      return t("feeEducators");
    case "organisation":
      return t("feeOrganisations");
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}

function feeTierAction(id: FeeTierId, t: (key: MessageKey) => string) {
  switch (id) {
    case "customer":
      return t("postJob");
    case "tradie":
      return t("oneTradeLead");
    case "professional":
      return t("directoryModel");
    case "educator":
      return t("packLead");
    case "organisation":
      return t("listingTender");
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}

function packLabel(id: CreditPackId, t: (key: MessageKey) => string) {
  switch (id) {
    case "lead":
      return t("packLead");
    case "quotes5":
      return t("packQuotes5");
    case "quotes15":
      return t("packQuotes15");
    case "starter":
      return t("packStarter");
    case "value":
      return t("packValue");
    case "pro":
      return t("packPro");
    case "business":
      return t("packBusiness");
    case "enterprise":
      return t("packEnterprise");
    case "yearly-lite":
      return t("yearlyPackLite");
    case "yearly-starter":
      return t("yearlyPackStarter");
    case "yearly-advanced":
      return t("yearlyPackAdvanced");
    case "yearly-premium":
      return t("yearlyPackPremium");
    case "yearly-platinum":
      return t("yearlyPackPlatinum");
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}
