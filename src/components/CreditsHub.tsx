"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  CREDIT_CURRENCIES,
  CREDIT_PACKS,
  FEE_TIERS,
  formatCreditMoney,
  type CreditCurrency,
} from "@/lib/credits";
import { OPERATOR } from "@/lib/entity";

type LedgerEntry = {
  id: string;
  delta_credits: number;
  reason: string;
  created_at: string;
};

type CreditsPayload = {
  signedIn: boolean;
  demo?: boolean;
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
          Credit packs are billed in AUD or NZD through Stripe Checkout, including for buyers outside Australia and New
          Zealand. The selected billing currency is shown on every pack before Checkout. Sample jobs, sample quotes, and
          demo accounts are never charged.
        </p>
      </div>

      <section className="card p-6">
        <h2 className="text-2xl">Fee schedule</h2>
        <p className="muted mt-2 leading-7">
          Ordinary job requests and quotes are free. Training inquiries use 6 credits and tenders use 10 credits. Amounts
          below use {currency}. One credit is {formatCreditMoney(5, currency)}.
        </p>
        <div className="mt-4 grid gap-3">
          {FEE_TIERS.map((tier) => (
            <article key={tier.id} className="border border-[var(--line)] rounded-xl p-4">
              <p className="font-semibold">{tier.label}</p>
              <p className="mt-1">
                {tier.credits === 0
                  ? "Free"
                  : `${tier.credits} credits (${formatCreditMoney(tier.unitAmount, currency)})`}{" "}
                · {tier.action}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="card p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl">Credit packs</h2>
            <p className="muted mt-2">Purchased through Stripe Checkout for {OPERATOR.legalName}.</p>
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
        <div className="grid-cards mt-5">
          {CREDIT_PACKS.map((pack) => (
            <article key={pack.id} className="card p-5">
              <p className="text-sm font-semibold text-[var(--forest)]">{pack.name}</p>
              <h3 className="text-2xl mt-1">
                {pack.credits} credit{pack.credits === 1 ? "" : "s"}
              </h3>
              <p className="mt-2 text-xl">{formatCreditMoney(pack.amount, currency)}</p>
              <p className="muted text-sm mt-1">{formatCreditMoney(pack.perCredit, currency)} per credit</p>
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
