"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ADVERTISING_PLAN,
  CREDIT_CURRENCIES,
  CREDIT_PACKS,
  FEE_TIERS,
  formatCreditMoney,
  type CreditCurrency,
} from "@/lib/credits";
import { OPERATOR, WORLDWIDE_LISTING_MODELS_NOTICE } from "@/lib/entity";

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
}: {
  stripeReady: boolean;
  webhookReady: boolean;
}) {
  const [currency, setCurrency] = useState<CreditCurrency>("AUD");
  const [data, setData] = useState<CreditsPayload | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyPack, setBusyPack] = useState("");
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/credits");
    const payload = (await res.json()) as CreditsPayload & { error?: string };
    if (!res.ok) {
      setError(payload.error || "Could not load credits.");
      setLoaded(true);
      return;
    }
    setData(payload);
    setLoaded(true);
  }, []);

  useEffect(() => {
    load().catch(() => setError("Could not load credits."));
  }, [load]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    if (params.get("checkout") === "cancelled") {
      setNotice("Checkout was cancelled. No charge was taken.");
    }
    if (!sessionId) return;
    fetch("/api/credits/confirm", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId }),
    })
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) setError(payload.error || "Credit purchase could not be confirmed.");
        else {
          setNotice("Credit pack paid. Your balance has been updated.");
          await load();
        }
      })
      .catch(() => setError("Credit purchase could not be confirmed."));
  }, [load]);

  async function buyPack(packId: string) {
    setError("");
    setNotice("");
    setBusyPack(packId);
    const res = await fetch("/api/credits/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ packId, currency }),
    });
    const payload = await res.json();
    setBusyPack("");
    if (!res.ok) {
      setError(payload.error || "Could not start checkout.");
      return;
    }
    window.location.href = payload.url;
  }

  return (
    <div className="grid gap-6">
      <div className="card p-6 grid gap-4 leading-7">
        <p>
          {stripeReady
            ? `Stripe Checkout is connected for ${OPERATOR.legalName}, ABN ${OPERATOR.abn}, ACN ${OPERATOR.acn}.`
            : "Stripe Checkout is not connected yet. No charge is taken until Checkout is connected."}
        </p>
        <p>
          Platform fees and credit packs are paid to {OPERATOR.legalName}. Uber Tradies does not collect or hold job or
          service payments, does not hold provider payouts, and is not a party to any work contract. Customers, tradies,
          professionals, educators, institutions, corporations, and government organisations agree on scope, invoicing,
          and payment directly with each other.
        </p>
        <p>
          {webhookReady
            ? "Stripe webhooks are connected. After Checkout, Stripe confirms the credit pack, and the signed-in buyer can also return to this page to confirm payment."
            : "Webhook confirmation is not connected yet. After Checkout, the signed-in buyer returns to this page and the app confirms the credit pack with Stripe."}
        </p>
        <p>
          Tradies, builders, solicitors, and other providers can advertise their business for{" "}
          {formatCreditMoney(ADVERTISING_PLAN.amountExGst, currency)} plus GST, which is{" "}
          {formatCreditMoney(ADVERTISING_PLAN.amount, currency)} including GST, and then have unlimited quotes and leads.
          Otherwise they can pay per lead, or buy a quote pack or credit pack for slightly cheaper leads. A trade or
          building lead, including landscaping and pool work, uses 2 credits. Payments are billed in AUD or NZD through
          Stripe Checkout. Sample jobs, sample quotes, and demo accounts are never charged.
        </p>
        <p>{WORLDWIDE_LISTING_MODELS_NOTICE}</p>
      </div>

      <section className="card p-6">
        <h2 className="text-2xl">Tradies, tradesmen, and builders</h2>
        <p className="muted mt-2 leading-7">
          Trade businesses use a directory and lead model in every region, including Australia. A customer posts a job,
          matching tradies, tradesmen, and builders see the lead, and up to 3 businesses can accept it unless the client
          asks for more. Accepting a lead uses credits, unless the business has paid advertising. The business profile
          appears in the directory. Uber Tradies does not take a commission on the job.
        </p>
      </section>

      <section className="card p-6">
        <h2 className="text-2xl">Professional listings and other providers</h2>
        <p className="muted mt-2 leading-7">
          Doctors, lawyers, accountants, engineers, trainers, NDIS providers, and other non-trade listings use a
          directory model in every region, including Australia. The profile is listed so clients can find it and send an
          enquiry. Responding to a live enquiry uses the professional or educator connection fee, unless the provider has
          paid advertising. This is separate from the trade lead model used by tradies, tradesmen, and builders.
        </p>
      </section>

      <section className="card p-6">
        <h2 className="text-2xl">Business advertising</h2>
        <p className="muted mt-2 leading-7">
          Pay {formatCreditMoney(ADVERTISING_PLAN.amountExGst, currency)} plus GST to advertise the business on Uber
          Tradies and quote or unlock unlimited leads. The checkout total is{" "}
          {formatCreditMoney(ADVERTISING_PLAN.amount, currency)} including GST.
        </p>
        {data?.advertising ? (
          <p className="mt-4 font-medium">Business advertising is active. Quotes and leads are unlimited.</p>
        ) : (
          <button
            className="btn btn-primary mt-4"
            type="button"
            disabled={!data?.signedIn || Boolean(data.demo) || !stripeReady || busyPack === ADVERTISING_PLAN.id}
            onClick={() => buyPack(ADVERTISING_PLAN.id)}
          >
            {busyPack === ADVERTISING_PLAN.id
              ? "Starting checkout…"
              : `Advertise for ${formatCreditMoney(ADVERTISING_PLAN.amountExGst, currency)} + GST`}
          </button>
        )}
      </section>

      <section className="card p-6">
        <h2 className="text-2xl">Fee schedule</h2>
        <p className="muted mt-2 leading-7">
          Fair, scaled credit usage by participant tier. Amounts below use {currency}. One credit is{" "}
          {formatCreditMoney(5, currency)}. If an open live job has received no quotes for more than 7 days, its lead
          unlock or quote credit cost drops by 1 credit per full day after day 7 until it becomes a Free lead. Jobs with
          at least one quote keep the standard credit price.
        </p>
        <div className="mt-4 grid gap-3">
          {FEE_TIERS.map((tier) => (
            <article key={tier.id} className="border border-[var(--line)] rounded-xl p-4">
              <p className="font-semibold">{tier.label}</p>
              <p className="mt-1">
                {tier.credits} credit{tier.credits === 1 ? "" : "s"} ({formatCreditMoney(tier.unitAmount, currency)}) ·{" "}
                {tier.action}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="card p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl">Pay per lead or buy a quote pack</h2>
            <p className="muted mt-2">
              Purchased through Stripe Checkout for {OPERATOR.legalName}. Pay per lead covers one trade quote. A quote
              pack or credit pack gives slightly cheaper leads than paying one lead at a time.
            </p>
          </div>
          <label className="field">
            <span>Currency</span>
            <select
              className="input"
              value={currency}
              onChange={(event) => setCurrency(event.target.value as CreditCurrency)}
            >
              {CREDIT_CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </label>
        </div>
        {!loaded ? (
          <p className="mt-4 muted">Checking your credit balance…</p>
        ) : data?.signedIn ? (
          <p className="mt-4 font-medium">
            {data.demo
              ? "Demo accounts are never charged and do not buy credits."
              : `Credit balance: ${data.balance ?? 0}`}
          </p>
        ) : (
          <p className="mt-4">
            <Link href="/login">Sign in</Link> to see your balance and buy credits.
          </p>
        )}
        {(
          [
            ["lead", "Pay per lead"],
            ["quote", "Quote packs"],
            ["credit", "Other credit packs"],
          ] as const
        ).map(([group, heading]) => (
          <div key={group} className="mt-5">
            <h3 className="text-xl">{heading}</h3>
            <div className="grid-cards mt-3">
              {CREDIT_PACKS.filter((pack) => pack.group === group).map((pack) => (
                <article key={pack.id} className="card p-5">
                  <p className="text-sm font-semibold text-[var(--forest)]">{pack.name}</p>
                  <h3 className="text-2xl mt-1">
                    {pack.credits} credit{pack.credits === 1 ? "" : "s"}
                  </h3>
                  <p className="mt-2 text-xl">{formatCreditMoney(pack.amount, currency)}</p>
                  <p className="muted text-sm mt-1">
                    {pack.group === "lead"
                      ? "One trade or building lead"
                      : pack.group === "quote"
                        ? `${pack.credits / 2} trade quotes`
                        : `${formatCreditMoney(pack.perCredit, currency)} per credit`}
                  </p>
                  <button
                    className="btn btn-primary mt-4"
                    type="button"
                    disabled={!data?.signedIn || Boolean(data.demo) || !stripeReady || busyPack === pack.id}
                    onClick={() => buyPack(pack.id)}
                  >
                    {busyPack === pack.id ? "Starting checkout…" : `Buy with Stripe (${currency})`}
                  </button>
                </article>
              ))}
            </div>
          </div>
        ))}
        {data?.ledger?.length ? (
          <div className="mt-6">
            <h3 className="text-xl">Recent credit activity</h3>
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
