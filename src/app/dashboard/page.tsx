"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SampleBadge, StatusBadge } from "@/components/Badges";
import { GetMoreQuotesButton } from "@/components/GetMoreQuotesButton";
import { CustomerContactDetails } from "@/components/CustomerContactDetails";
import { DemoCustomerHub } from "@/components/DemoCustomerHub";
import { useI18n } from "@/components/I18nProvider";
import { canOfferMoreQuotes } from "@/lib/contact";
import { tradeName } from "@/lib/constants";
import { moneyRange } from "@/lib/format";
import { jobCanBeClosed } from "@/lib/job-owner";
import type { Job, TradieProfile } from "@/lib/types";
import { InvitePanel } from "@/components/InvitePanel";
import { ManagePlanPanel } from "@/components/ManagePlanPanel";

type Me = {
  id: string;
  role: string;
  name: string;
  email?: string;
  phone?: string | null;
  isDemo?: boolean;
  emailVerified?: boolean;
  phoneVerified?: boolean;
};
type Counts = { tradies: number; openJobs: number; activeQuotes: number; bookings: number };

export default function DashboardPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [operator, setOperator] = useState(false);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [quotedJobs, setQuotedJobs] = useState<Job[]>([]);
  const [profile, setProfile] = useState<TradieProfile | null>(null);
  const [error, setError] = useState("");
  const [verifyNotice, setVerifyNotice] = useState("");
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
        <h1 className="text-4xl">{t("dashboard")}</h1>
        <p className="muted mt-2">{t("loadingRecords")}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="shell py-10">
        <h1 className="text-4xl">{t("dashboard")}</h1>
        <p className="notice mt-6">{error}</p>
      </div>
    );
  }

  if (operator && (!me || me.role === "admin") && counts) {
    return (
      <div className="shell py-10">
        <h1 className="text-4xl">{t("operatorDashboard")}</h1>
        <p className="muted mt-2">{t("operatorSignedIn")}</p>
        <div className="grid-cards mt-6">
          <Metric label={t("openJobs")} value={counts.openJobs} />
          <Metric label={t("activeQuotes")} value={counts.activeQuotes} />
          <Metric label={t("bookings")} value={counts.bookings} />
          <Metric label={t("listedProviders")} value={counts.tradies} />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/admin" className="btn btn-primary">
            {t("marketplaceMetrics")}
          </Link>
          <Link href="/admin/tradies" className="btn btn-forest">
            {t("reviewCompliance")}
          </Link>
        </div>
      </div>
    );
  }

  if (!me) return null;

  if (me.role === "tradie") {
    return (
      <div className="shell py-10">
        <h1 className="text-4xl">{t("providerDashboard")}</h1>
        <p className="muted mt-2">{t("signedInAs", { name: me.name })}</p>
        {!me.isDemo && !me.emailVerified && !me.phoneVerified ? (
          <div className="notice mt-4">
            Confirm your email before quoting on a job.{" "}
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                void fetch("/api/auth/verify-email", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" })
                  .then(async (res) => {
                    const data = (await res.json()) as { error?: string; sent?: boolean };
                    setVerifyNotice(res.ok ? "Confirmation email sent. Check your inbox." : data.error || "Could not send the confirmation email.");
                  })
                  .catch(() => setVerifyNotice("Could not send the confirmation email."));
              }}
            >
              Resend confirmation email
            </button>
            {verifyNotice ? <p className="mt-2 text-sm">{verifyNotice}</p> : null}
          </div>
        ) : null}
        {!profile ? (
          <div className="notice mt-6">{t("createProviderProfile")}</div>
        ) : (
          <p className="mt-3">
            {profile.business_name} · {profile.verification_status}
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/tradie/profile" className="btn btn-primary">
            {t("editProfile")}
          </Link>
          {profile ? (
            <Link href={`/tradies/${profile.id}`} className="btn btn-ghost">
              {t("viewPublicInfo")}
            </Link>
          ) : null}
          <Link href="/tradie/jobs" className="btn btn-ghost">
            {t("browseMatchingJobs")}
          </Link>
          <Link href="/insurance" className="btn btn-ghost">
            {t("footerInsurance")}
          </Link>
          <Link href="/finance" className="btn btn-ghost">
            {t("footerFinance")}
          </Link>
        </div>
        <ManagePlanPanel demo={Boolean(me.isDemo)} />
        {me.isDemo ? (
          <>
            <p className="notice mt-6 leading-7">
              <SampleBadge show /> {t("demoDashboardNotice")} {t("demoTradieFeedLead")}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/demo/tradies" className="btn btn-ghost">
                {t("demoProvidersTitle")}
              </Link>
              <Link href="/readiness" className="btn btn-ghost">
                {t("demoOpenReadiness")}
              </Link>
            </div>
          </>
        ) : null}
        <JobList
          title={me.isDemo ? t("demoTradieFeedTitle") : t("matchingOpenJobs")}
          jobs={jobs}
          empty={t("nothingHere")}
          quotesLabel={(count) => t("quotesCount", { count })}
          demo={Boolean(me.isDemo)}
        />
        <JobList title={t("quotedBookedJobs")} jobs={quotedJobs} empty={t("nothingHere")} quotesLabel={(count) => t("quotesCount", { count })} />
        <InvitePanel />
      </div>
    );
  }

  return (
    <div className="shell py-10">
      <h1 className="text-4xl">{t("customerDashboard")}</h1>
      <p className="muted mt-2">{t("signedInAs", { name: me.name })}</p>
      {!me.isDemo && !me.emailVerified && !me.phoneVerified ? (
        <div className="notice mt-4">
          Confirm your email before posting a job or sending SMS alerts.{" "}
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => {
              void fetch("/api/auth/verify-email", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" })
                .then(async (res) => {
                  const data = (await res.json()) as { error?: string; sent?: boolean };
                  setVerifyNotice(res.ok ? "Confirmation email sent. Check your inbox." : data.error || "Could not send the confirmation email.");
                })
                .catch(() => setVerifyNotice("Could not send the confirmation email."));
            }}
          >
            Resend confirmation email
          </button>
          {verifyNotice ? <p className="mt-2 text-sm">{verifyNotice}</p> : null}
        </div>
      ) : null}
      <CustomerContactDetails
        email={me.email}
        phone={me.phone}
        onPhoneSaved={(phone) => setMe((current) => (current ? { ...current, phone } : current))}
      />
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/jobs/new" className="btn btn-primary">
          {t("postJob")}
        </Link>
        <Link href="/customer/profile" className="btn btn-ghost">
          {t("editClientProfile")}
        </Link>
        <Link href={`/clients/${me.id}`} className="btn btn-ghost">
          {t("viewClientInfo")}
        </Link>
        <Link href="/insurance" className="btn btn-ghost">
          {t("footerInsurance")}
        </Link>
        <Link href="/finance" className="btn btn-ghost">
          {t("footerFinance")}
        </Link>
      </div>
      {me.isDemo ? (
        <DemoCustomerHub jobs={jobs} />
      ) : (
        <JobList
          title={t("yourJobs")}
          jobs={jobs}
          empty={t("nothingHere")}
          quotesLabel={(count) => t("quotesCount", { count })}
          ownerId={me.id}
          onClosed={(jobId) => setJobs((current) => current.map((job) => (job.id === jobId ? { ...job, status: "Cancelled" } : job)))}
          onMoreQuotes={(job) => setJobs((current) => current.map((item) => (item.id === job.id ? { ...item, ...job } : item)))}
        />
      )}
      <InvitePanel />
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

function JobList({
  title,
  jobs,
  empty,
  quotesLabel,
  demo = false,
  ownerId,
  onClosed,
  onMoreQuotes,
}: {
  title: string;
  jobs: Job[];
  empty: string;
  quotesLabel: (count: number) => string;
  demo?: boolean;
  ownerId?: string;
  onClosed?: (jobId: string) => void;
  onMoreQuotes?: (job: Job) => void;
}) {
  return (
    <section className="mt-8">
      <h2 className="text-2xl">{title}</h2>
      <div className="grid gap-3 mt-4">
        {jobs.length === 0 ? <p className="muted">{empty}</p> : null}
        {jobs.map((job) => (
          <JobListItem
            key={job.id}
            job={job}
            demo={demo}
            quotesLabel={quotesLabel}
            canClose={Boolean(ownerId && job.customer_id === ownerId && jobCanBeClosed(job.status))}
            canRequestMoreQuotes={
              Boolean(ownerId && job.customer_id === ownerId) &&
              canOfferMoreQuotes({ status: job.status, maxQuotes: job.max_quotes, quoteCount: job.quote_count })
            }
            onClosed={onClosed}
            onMoreQuotes={onMoreQuotes}
          />
        ))}
      </div>
    </section>
  );
}

function JobListItem({
  job,
  demo,
  quotesLabel,
  canClose,
  canRequestMoreQuotes,
  onClosed,
  onMoreQuotes,
}: {
  job: Job;
  demo: boolean;
  quotesLabel: (count: number) => string;
  canClose: boolean;
  canRequestMoreQuotes: boolean;
  onClosed?: (jobId: string) => void;
  onMoreQuotes?: (job: Job) => void;
}) {
  const [confirmClose, setConfirmClose] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function closeJob() {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/jobs/${job.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "close" }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Could not close this job");
      return;
    }
    setConfirmClose(false);
    onClosed?.(job.id);
  }

  return (
    <div className="card p-4 flex flex-wrap items-center justify-between gap-3">
      <Link href={demo ? `/demo/jobs/${job.id}` : `/jobs/${job.id}`} className="no-underline flex-1">
        <div className="flex gap-2 mb-1">
          <SampleBadge show={job.is_sample} />
          <StatusBadge status={job.status} />
        </div>
        <p className="font-semibold">{job.title}</p>
        <p className="muted text-sm">
          {tradeName(job.trade_slug)} · {job.suburb}, {job.region} · {moneyRange(job.budget_min, job.budget_max, job.region)}
          {job.payment_schedule === "stages" ? " · Stage payments" : ""}
        </p>
      </Link>
      <div className="flex flex-wrap items-center gap-2">
        {job.quote_count == null ? null : <span className="text-sm muted">{quotesLabel(job.quote_count)}</span>}
        {canRequestMoreQuotes ? (
          <GetMoreQuotesButton
            jobId={job.id}
            onUpdated={() => {
              void fetch(`/api/jobs/${job.id}`, { cache: "no-store" })
                .then((res) => res.json())
                .then((data) => {
                  if (data.job) onMoreQuotes?.(data.job as Job);
                })
                .catch(() => undefined);
            }}
          />
        ) : null}
        {canClose && !confirmClose ? (
          <button className="btn btn-ghost" type="button" disabled={busy} onClick={() => setConfirmClose(true)}>
            Close job
          </button>
        ) : null}
      </div>
      {canClose && confirmClose ? (
        <div className="notice w-full">
          <p>Close this job? Providers will stop seeing it as an open lead.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn btn-primary" type="button" disabled={busy} onClick={() => void closeJob()}>
              Confirm close
            </button>
            <button className="btn btn-ghost" type="button" disabled={busy} onClick={() => setConfirmClose(false)}>
              Keep job open
            </button>
          </div>
          {error ? <p className="mt-2">{error}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
