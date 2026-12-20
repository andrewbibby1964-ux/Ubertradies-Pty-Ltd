"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { LaunchRegionOptions } from "@/components/RegionOptions";
import { CategoryOptions } from "@/components/CategoryOptions";
import { TRADES, URGENCY, currencyForRegion, isActiveRegion } from "@/lib/constants";

type JobDraft = {
  title?: string;
  trade?: string;
  suburb?: string;
  region?: string;
  description?: string;
  urgency?: string;
};

export default function NewJobPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<JobDraft | null>(null);
  const [region, setRegion] = useState("Sydney");
  const [accountRegion, setAccountRegion] = useState("Sydney");
  const currency = currencyForRegion(region);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (!data.user) router.push("/login");
        else if (data.user.role !== "customer") setError("Switch to a customer account to post a job.");
        else {
          if (typeof data.user.region === "string" && isActiveRegion(data.user.region)) {
            setAccountRegion(data.user.region);
            setRegion(data.user.region);
          }
          setReady(true);
        }
      });
  }, [router]);

  useEffect(() => {
    if (!ready) return;
    const raw = sessionStorage.getItem("ut_job_draft");
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as JobDraft;
      setDraft(parsed);
      if (parsed.region) setRegion(parsed.region);
    } catch {
      sessionStorage.removeItem("ut_job_draft");
    }
  }, [ready]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        trade: form.get("trade"),
        suburb: form.get("suburb"),
        region: form.get("region"),
        description: form.get("description"),
        budgetMin: form.get("budgetMin"),
        budgetMax: form.get("budgetMax"),
        urgency: form.get("urgency"),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not post job");
      return;
    }
    sessionStorage.removeItem("ut_job_draft");
    router.push(`/jobs/${data.job.id}`);
  }

  return (
    <div className="shell py-10 max-w-2xl">
      <h1 className="text-4xl">Post a job</h1>
      <p className="muted mt-2 leading-7">
        Post a live job request for lawful work in an opened marketplace region across Australia (NSW, VIC, QLD, WA, SA,
        TAS, ACT, and NT), New Zealand, and the United Kingdom. Customers can ask for a tradesperson, trainer, nurse,
        doctor, engineer, broker, lender, NDIS provider, or another provider. Sample demo jobs are never charged. A live
        booking is paid with Stripe Checkout in the job currency: AUD for Australian jobs, NZD for New Zealand jobs, and
        GBP for United Kingdom jobs. Canada, the United States, and other Global markets stay held until that phase
        opens.
      </p>
      {!ready && !error ? <p className="mt-6 muted">Checking your account…</p> : null}
      {error ? <p className="notice mt-6">{error}</p> : null}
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
            <select className="input" name="trade" required defaultValue={draft ? draft.trade || "" : TRADES[0].slug}>
              {draft && !draft.trade ? <option value="">Confirm category</option> : null}
              <CategoryOptions />
            </select>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field">
              <span>Suburb</span>
              <input className="input" name="suburb" required defaultValue={draft?.suburb ?? ""} />
            </label>
            <label className="field">
              <span>Region</span>
              <select
                className="input"
                name="region"
                defaultValue={draft?.region || accountRegion}
                onChange={(event) => setRegion(event.target.value)}
              >
                <LaunchRegionOptions />
              </select>
            </label>
          </div>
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
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="field">
              <span>Budget min ({currency})</span>
              <input className="input" name="budgetMin" type="number" min={0} />
            </label>
            <label className="field">
              <span>Budget max ({currency})</span>
              <input className="input" name="budgetMax" type="number" min={0} />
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
          <button className="btn btn-primary" type="submit">
            Publish job request
          </button>
        </form>
      ) : null}
    </div>
  );
}
