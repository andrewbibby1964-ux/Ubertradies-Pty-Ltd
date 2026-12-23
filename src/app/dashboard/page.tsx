"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { SampleBadge, StatusBadge } from "@/components/Badges";
import { tradeName } from "@/lib/constants";
import { moneyRange } from "@/lib/format";
import type { Job, TradieProfile } from "@/lib/types";

type Me = { id: string; role: string; name: string; email?: string; phone?: string | null };
type Counts = { tradies: number; openJobs: number; activeQuotes: number; bookings: number };

export default function DashboardPage() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [operator, setOperator] = useState(false);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [quotedJobs, setQuotedJobs] = useState<Job[]>([]);
  const [profile, setProfile] = useState<TradieProfile | null>(null);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const meRes = await fetch("/api/auth/me");
      const meData = await meRes.json();
      if (cancelled) return;
      if (!meData.user && !meData.operator) {
        router.push("/login");
        return;
      }
      setOperator(Boolean(meData.operator));
      setMe(meData.user ?? null);
      if (meData.operator && (!meData.user || meData.user.role === "admin")) {
        const metricsRes = await fetch("/api/admin/metrics");
        const metrics = await metricsRes.json();
        if (!metricsRes.ok) {
          setError(metrics.error || "Could not load operator metrics.");
          setReady(true);
          return;
        }
        setCounts(metrics.counts);
        setReady(true);
        return;
      }
      if (!meData.user) {
        router.push("/login");
        return;
      }
      const jobsRes = await fetch("/api/jobs");
      const jobsData = await jobsRes.json();
      if (!jobsRes.ok) {
        setError(jobsData.error || "Could not load jobs.");
        setReady(true);
        return;
      }
      setJobs(jobsData.jobs || []);
      setQuotedJobs(jobsData.quotedJobs || []);
      setProfile(jobsData.profile || null);
      setReady(true);
    }
    load().catch(() => {
      if (!cancelled) {
        setError("Could not load the dashboard.");
        setReady(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!ready) {
    return (
      <div className="shell py-10">
        <h1 className="text-4xl">Dashboard</h1>
        <p className="muted mt-2">Loading your marketplace records…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="shell py-10">
        <h1 className="text-4xl">Dashboard</h1>
        <p className="notice mt-6">{error}</p>
      </div>
    );
  }

  if (operator && (!me || me.role === "admin") && counts) {
    return (
      <div className="shell py-10">
        <h1 className="text-4xl">Operator dashboard</h1>
        <p className="muted mt-2">Signed in as the administrator for UBERTRADIES PTY LTD. Sample records are synthetic.</p>
        <div className="grid-cards mt-6">
          <Metric label="Open jobs" value={counts.openJobs} />
          <Metric label="Active quotes" value={counts.activeQuotes} />
          <Metric label="Bookings" value={counts.bookings} />
          <Metric label="Listed providers" value={counts.tradies} />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/admin" className="btn btn-primary">
            Marketplace metrics
          </Link>
          <Link href="/admin/tradies" className="btn btn-forest">
            Review tradie compliance
          </Link>
        </div>
      </div>
    );
  }

  if (!me) return null;

  if (me.role === "tradie") {
    return (
      <div className="shell py-10">
        <h1 className="text-4xl">Provider dashboard</h1>
        <p className="muted mt-2">
          Signed in as {me.name}. Providers offering a lawful skill, trade, profession, or business can quote matching
          live jobs from this dashboard. Sample jobs stay labelled.
        </p>
        {!profile ? (
          <div className="notice mt-6">Create your provider profile before quoting on jobs.</div>
        ) : (
          <p className="mt-3">
            {profile.business_name} · {profile.verification_status}
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/tradie/profile" className="btn btn-primary">
            Edit profile & compliance
          </Link>
          {profile ? (
            <Link href={`/tradies/${profile.id}`} className="btn btn-ghost">
              View public information
            </Link>
          ) : null}
          <Link href="/tradie/jobs" className="btn btn-ghost">
            Browse matching jobs
          </Link>
          <Link href="/insurance" className="btn btn-ghost">
            Insurance
          </Link>
          <Link href="/finance" className="btn btn-ghost">
            Finance
          </Link>
        </div>
        <JobList title="Matching open jobs" jobs={jobs} />
        <JobList title="Your quoted and booked jobs" jobs={quotedJobs} />
      </div>
    );
  }

  return (
    <div className="shell py-10">
      <h1 className="text-4xl">Customer dashboard</h1>
      <p className="muted mt-2">
        Signed in as {me.name}. Seeded sample jobs are labelled and never charged. Live jobs use platform credits. Job payments are settled directly with the provider.
      </p>
      <form
        className="card p-4 mt-5 grid gap-3 max-w-lg"
        onSubmit={async (event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const res = await fetch("/api/auth/contact", {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ phone: form.get("phone") }),
          });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error || "Could not save phone number");
            return;
          }
          setMe((current) => (current ? { ...current, phone: data.user?.phone || "" } : current));
        }}
      >
        <p className="text-sm">Contact email: {me.email || "Not supplied"}</p>
        <label className="field">
          <span>Contact phone number</span>
          <input className="input" name="phone" required defaultValue={me.phone || ""} />
        </label>
        <button className="btn btn-ghost" type="submit">
          Save contact phone
        </button>
      </form>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/jobs/new" className="btn btn-primary">
          Post a job
        </Link>
        <Link href="/customer/profile" className="btn btn-ghost">
          Edit client profile
        </Link>
        <Link href={`/clients/${me.id}`} className="btn btn-ghost">
          View client information
        </Link>
        <Link href="/insurance" className="btn btn-ghost">
          Insurance
        </Link>
        <Link href="/finance" className="btn btn-ghost">
          Finance
        </Link>
      </div>
      <JobList title="Your jobs" jobs={jobs} />
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="card p-5">
      <p className="text-3xl display">{value}</p>
      <p className="muted text-sm">{label}</p>
    </div>
  );
}

function JobList({ title, jobs }: { title: string; jobs: Job[] }) {
  return (
    <section className="mt-8">
      <h2 className="text-2xl">{title}</h2>
      <div className="grid gap-3 mt-4">
        {jobs.length === 0 ? <p className="muted">Nothing here yet.</p> : null}
        {jobs.map((job) => (
          <Link key={job.id} href={`/jobs/${job.id}`} className="card p-4 no-underline flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex gap-2 mb-1">
                <SampleBadge show={job.is_sample} />
                <StatusBadge status={job.status} />
              </div>
              <p className="font-semibold">{job.title}</p>
              <p className="muted text-sm">
                {tradeName(job.trade_slug)} · {job.suburb}, {job.region} · {moneyRange(job.budget_min, job.budget_max, job.region)}
                {job.payment_schedule === "stages" ? " · Stage payments" : ""}
              </p>
            </div>
            {job.quote_count == null ? null : <span className="text-sm muted">{job.quote_count} quotes</span>}
          </Link>
        ))}
      </div>
    </section>
  );
}
