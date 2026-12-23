"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { LocationFields } from "@/components/LocationFields";
import { CategoryOptions } from "@/components/CategoryOptions";
import { TRADES, URGENCY, countryForRegion, currencyForRegion, isActiveRegion } from "@/lib/constants";
import { buildingContractForJob } from "@/lib/building-contracts";
import { jobNeedsHbcf } from "@/lib/credentials";
import { jobPrefersStagePayments } from "@/lib/quote-documents";
import {
  customerIntentFromSearch,
  jobPostCredits,
  listingKindForTrade,
  type ListingKind,
} from "@/lib/credits";

type JobDraft = {
  title?: string;
  trade?: string;
  suburb?: string;
  region?: string;
  description?: string;
  urgency?: string;
};

function NewJobForm() {
  const router = useRouter();
  const params = useSearchParams();
  const intent = customerIntentFromSearch(params.get("intent"));
  const [error, setError] = useState("");
  const [needsCredits, setNeedsCredits] = useState(false);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<JobDraft | null>(null);
  const [region, setRegion] = useState("Sydney");
  const [country, setCountry] = useState("Australia");
  const [accountRegion, setAccountRegion] = useState("Sydney");
  const [trade, setTrade] = useState<string>(TRADES[0].slug);
  const [budgetMax, setBudgetMax] = useState("");
  const [propertyKind, setPropertyKind] = useState<"residential" | "commercial">("residential");
  const [paymentSchedule, setPaymentSchedule] = useState<"full" | "stages">("full");
  const [allowMoreQuotes, setAllowMoreQuotes] = useState(false);
  const [listingKind, setListingKind] = useState<ListingKind>(intent === "service" ? "service" : "job");
  const [creditBalance, setCreditBalance] = useState<number | null>(null);
  const [demo, setDemo] = useState(false);
  const [paidPack, setPaidPack] = useState(false);
  const currency = currencyForRegion(region);
  const resolvedKind = listingKindForTrade(trade, listingKind);
  const creditsRequired = demo ? 0 : jobPostCredits(resolvedKind);
  const contractRule = buildingContractForJob({
    trade,
    budgetMax: budgetMax ? Number(budgetMax) : null,
    country,
    region,
    propertyKind,
  });

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (!data.user) {
          const next = intent ? `/jobs/new?intent=${intent}` : "/jobs/new";
          router.push(`/login?next=${encodeURIComponent(next)}`);
        }
        else if (data.user.role !== "customer") setError("Switch to a customer account to post a job.");
        else {
          if (typeof data.user.region === "string" && isActiveRegion(data.user.region)) {
            setAccountRegion(data.user.region);
            setRegion(data.user.region);
            setCountry(countryForRegion(data.user.region) || "Australia");
          }
          setDemo(Boolean(data.user.isDemo));
          setReady(true);
          fetch("/api/credits")
            .then((res) => res.json())
            .then((credits) => {
              if (typeof credits.balance === "number") setCreditBalance(credits.balance);
              setPaidPack(Boolean(credits.paidPack));
            })
            .catch(() => undefined);
        }
      });
  }, [router, intent]);

  useEffect(() => {
    if (!ready) return;
    const raw = sessionStorage.getItem("ut_job_draft");
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as JobDraft;
      setDraft(parsed);
      if (parsed.region) {
        setRegion(parsed.region);
        setCountry(countryForRegion(parsed.region) || "Australia");
      }
      if (parsed.trade) setTrade(parsed.trade);
    } catch {
      sessionStorage.removeItem("ut_job_draft");
    }
  }, [ready]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNeedsCredits(false);
    const form = new FormData(event.currentTarget);
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        trade: form.get("trade"),
        suburb: form.get("suburb"),
        region: form.get("region"),
        country: form.get("country"),
        timezone: form.get("timezone"),
        workMode: form.get("workMode"),
        description: form.get("description"),
        budgetMin: form.get("budgetMin"),
        budgetMax: form.get("budgetMax"),
        urgency: form.get("urgency"),
        propertyKind: form.get("propertyKind"),
        paymentSchedule: form.get("paymentSchedule"),
        listingKind: resolvedKind,
        intent,
        allowMoreQuotes: form.get("allowMoreQuotes") === "on",
        maxQuotes: form.get("maxQuotes"),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not post job");
      setNeedsCredits(Boolean(data.buyCreditsUrl));
      return;
    }
    sessionStorage.removeItem("ut_job_draft");
    router.push(`/jobs/${data.job.id}`);
  }

  return (
    <div className="shell py-10 max-w-2xl">
      <h1 className="text-4xl">
        {intent === "quote"
          ? "Request a quote"
          : intent === "service"
            ? "Sign up for a service"
            : intent === "contact"
              ? "Request contact"
              : "Post a job"}
      </h1>
      <p className="muted mt-2 leading-7">
        Customers request a quote, sign up for a service, or request contact after a platform fee, commission, or credit
        pack is purchased. Post a live job or service request from any country, including remote, cross-border, and
        international work. Homeowners, businesses, institutions, and government procurement teams can ask for a
        tradesperson, labourer, apprentice, trainer, nurse, doctor, lawyer, engineer, or another provider. Providers in
        any other country can view and quote. Sample demo jobs are never charged. A live request uses platform credits.
        Job payments are settled directly with the provider.
      </p>
      {intent === "contact" && ready && !demo && !paidPack ? (
        <p className="notice mt-6">
          Contact stays closed until a credit pack is purchased.{" "}
          <Link href="/payments?intent=contact" className="font-semibold">
            Buy a credit pack
          </Link>
        </p>
      ) : null}
      {ready && !demo && (creditBalance ?? 0) < creditsRequired ? (
        <p className="notice mt-6">
          This live request needs {creditsRequired} credit{creditsRequired === 1 ? "" : "s"}. Your balance is{" "}
          {creditBalance ?? 0}.{" "}
          <Link href="/payments" className="font-semibold">
            Buy credits
          </Link>{" "}
          before you submit.
        </p>
      ) : null}
      {!ready && !error ? <p className="mt-6 muted">Checking your account…</p> : null}
      {error ? (
        <p className="notice mt-6">
          {error}{" "}
          {needsCredits ? (
            <Link href="/payments" className="font-semibold">
              Buy credits
            </Link>
          ) : null}
        </p>
      ) : null}
      {ready ? (
        <form key={`${draft ? "draft" : "blank"}-${accountRegion}`} onSubmit={onSubmit} className="card p-6 mt-6 grid gap-4">
          {draft ? (
            <p className="notice">
              The secretary filled this job from your description. Check every field before you post it. Nothing is
              sent to a tradie until you submit this form.
            </p>
          ) : null}
          <label className="field">
            <span>Title</span>
            <input className="input" name="title" required maxLength={120} defaultValue={draft?.title ?? ""} />
          </label>
          <label className="field">
            <span>Category</span>
            <select
              className="input"
              name="trade"
              required
              defaultValue={draft ? draft.trade || "" : TRADES[0].slug}
              onChange={(event) => setTrade(event.target.value)}
            >
              {draft && !draft.trade ? <option value="">Confirm category</option> : null}
              <CategoryOptions />
            </select>
          </label>
          <label className="field">
            <span>Listing type</span>
            <select
              className="input"
              name="listingKind"
              value={resolvedKind}
              onChange={(event) => setListingKind(event.target.value as ListingKind)}
            >
              <option value="job">Request a quote — 1 credit</option>
              <option value="service">Sign up for a service — 1 credit</option>
              <option value="training">Training inquiry or course pathway — 6 credits</option>
              <option value="tender">Tender, institution, or bulk workforce listing — 10 credits</option>
            </select>
          </label>
          <p className="muted text-sm">
            {demo
              ? "Demo accounts can post sample jobs without spending credits."
              : `This live listing uses ${creditsRequired} credit${creditsRequired === 1 ? "" : "s"}. Balance: ${creditBalance ?? 0}.`}{" "}
            <Link href="/payments">Buy credits</Link> if the balance is low.
          </p>
          <label className="field">
            <span>Suburb, site, or street area</span>
            <input className="input" name="suburb" required defaultValue={draft?.suburb ?? ""} />
          </label>
          <LocationFields
            defaultCountry={countryForRegion(draft?.region || accountRegion) || "Australia"}
            defaultRegion={draft?.region || accountRegion}
            onRegionChange={(nextRegion, nextCountry) => {
              setRegion(nextRegion);
              setCountry(nextCountry);
            }}
          />
          <label className="field">
            <span>Description</span>
            <textarea
              className="input min-h-32"
              name="description"
              required
              minLength={20}
              defaultValue={draft?.description ?? ""}
            />
          </label>
          <fieldset className="grid gap-2">
            <legend className="label">Job type</legend>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="propertyKind"
                value="residential"
                checked={propertyKind === "residential"}
                onChange={() => setPropertyKind("residential")}
              />
              Residential job
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="propertyKind"
                value="commercial"
                checked={propertyKind === "commercial"}
                onChange={() => setPropertyKind("commercial")}
              />
              Commercial job
            </label>
            <p className="muted text-sm leading-6">
              HBCF applies to Australian residential building jobs over $20,000. Commercial jobs do not need HBCF.
            </p>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="field">
              <span>Budget min ({currency})</span>
              <input
                className="input"
                name="budgetMin"
                type="number"
                min={0}
                onChange={(event) => {
                  if (jobPrefersStagePayments(budgetMax ? Number(budgetMax) : null, event.target.value ? Number(event.target.value) : null)) {
                    setPaymentSchedule("stages");
                  }
                }}
              />
            </label>
            <label className="field">
              <span>Budget max ({currency})</span>
              <input
                className="input"
                name="budgetMax"
                type="number"
                min={0}
                value={budgetMax}
                onChange={(event) => {
                  const next = event.target.value;
                  setBudgetMax(next);
                  if (jobPrefersStagePayments(next ? Number(next) : null)) setPaymentSchedule("stages");
                }}
              />
            </label>
            <label className="field">
              <span>Urgency</span>
              <select className="input" name="urgency" defaultValue={draft?.urgency || "flexible"}>
                {URGENCY.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <fieldset className="grid gap-2">
            <legend className="label">Payment</legend>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="paymentSchedule"
                value="full"
                checked={paymentSchedule === "full"}
                onChange={() => setPaymentSchedule("full")}
              />
              One payment
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="paymentSchedule"
                value="stages"
                checked={paymentSchedule === "stages"}
                onChange={() => setPaymentSchedule("stages")}
              />
              Stage payments
            </label>
            <p className="muted text-sm leading-6">
              A large job can be paid in stages, such as a deposit, progress, and completion. The full amount does not
              have to be paid at the front. Jobs of $20,000 or more start on stage payments.
            </p>
          </fieldset>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="allowMoreQuotes"
              checked={allowMoreQuotes}
              onChange={(event) => setAllowMoreQuotes(event.target.checked)}
            />
            I want more than 3 quotes
          </label>
          {allowMoreQuotes ? (
            <label className="field">
              <span>Maximum quotes</span>
              <input className="input" name="maxQuotes" type="number" min={4} max={10} defaultValue={5} />
            </label>
          ) : (
            <input type="hidden" name="maxQuotes" value="3" />
          )}
          <p className="muted text-sm leading-6">
            Each job accepts up to 3 quotes unless you ask for more. Providers are told about this limit.
          </p>
          {contractRule.requirement === "required" ? (
            <p className="notice text-sm leading-6">
              {contractRule.summary}{" "}
              {contractRule.jurisdiction === "New South Wales"
                ? "Use the Fair Trading home building contract. "
                : "The on-site contract follows the Fair Trading home building contract. "}
              <Link href="/building-contracts">Building contracts</Link>
            </p>
          ) : null}
          {jobNeedsHbcf(trade, null, budgetMax ? Number(budgetMax) : null, null, { country, region, propertyKind }) ? (
            <p className="notice text-sm leading-6">
              Australian residential building jobs over $20,000 need Home Building Compensation Fund cover. Check that
              the provider lists the HBCF provider, and the HBCF policy number for this job, before work starts.
            </p>
          ) : null}
          <button className="btn btn-primary" type="submit" disabled={intent === "contact" && !demo && !paidPack}>
            {intent === "quote"
              ? "Send quote request"
              : intent === "service"
                ? "Sign up for this service"
                : intent === "contact"
                  ? "Send contact request"
                  : "Publish job request"}
          </button>
        </form>
      ) : null}
    </div>
  );
}

export default function NewJobPage() {
  return (
    <Suspense>
      <NewJobForm />
    </Suspense>
  );
}
