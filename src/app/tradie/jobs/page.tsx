"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FreeLeadBadge, SampleBadge, StatusBadge } from "@/components/Badges";
import { useI18n } from "@/components/I18nProvider";
import { TradeLabel } from "@/components/CatalogLabel";
import { tradeName } from "@/lib/constants";
import { moneyRange } from "@/lib/format";
import type { Job, TradieProfile } from "@/lib/types";

export default function TradieJobsPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [profile, setProfile] = useState<TradieProfile | null>(null);
  const [advertising, setAdvertising] = useState(false);
  const [leadCredits, setLeadCredits] = useState(0);
  const [listingModel, setListingModel] = useState<"trade" | "directory">("trade");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const meRes = await fetch("/api/auth/me");
      const meData = await meRes.json();
      if (cancelled) return;
      if (!meData.user) {
        router.push("/login?next=/tradie/jobs");
        return;
      }
      if (meData.user.role !== "tradie") {
        router.push("/dashboard");
        return;
      }
      const jobsRes = await fetch("/api/jobs");
      const jobsData = await jobsRes.json();
      if (!jobsRes.ok) {
        setError(jobsData.error || "Could not load matching jobs.");
        setReady(true);
        return;
      }
      setJobs(jobsData.jobs || []);
      setProfile(jobsData.profile || null);
      setAdvertising(Boolean(jobsData.advertising));
      setLeadCredits(typeof jobsData.leadCredits === "number" ? jobsData.leadCredits : 0);
      setListingModel(jobsData.listingModel === "directory" ? "directory" : "trade");
      setDemo(Boolean(meData.user.isDemo || jobsData.demo));
      setReady(true);
    }
    load().catch(() => {
      if (!cancelled) {
        setError("Could not load matching jobs.");
        setReady(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="shell py-10">
      <h1 className="text-4xl">{demo ? t("demoTradieFeedTitle") : listingModel === "directory" ? t("directoryModel") : t("matchingOpenJobs")}</h1>
      {demo ? (
        <>
          <p className="notice mt-4 leading-7">
            {t("demoDashboardNotice")} {t("demoTradieFeedLead")}
          </p>
          <div className="mt-4">
            <Link href="/demo/tradies" className="btn btn-ghost">
              {t("demoProvidersTitle")}
            </Link>
          </div>
        </>
      ) : null}
      <p className="muted mt-2 leading-7">
        {listingModel === "directory"
          ? "Professional listings and other non-trade providers use a directory model in every region, including Australia. Clients find the listing, then send an enquiry. Review the enquiry, then respond and quote."
          : "Matching leads for tradies, tradesmen, and builders in your categories and service areas, in Australia and every other live region. Review the job, then accept the lead and quote. Each lead can be accepted by up to 3 businesses unless the client asks for more."}{" "}
        {advertising
          ? " Business advertising covers unlimited leads."
          : listingModel === "directory"
            ? ` Responding to a live enquiry uses ${leadCredits} credit${leadCredits === 1 ? "" : "s"}, paid as a connection fee or from a credit pack.`
            : ` Accepting a live lead uses ${leadCredits} credit${leadCredits === 1 ? "" : "s"}, paid per lead or from a credit pack.`}{" "}
        Uber Tradies does not take a commission on the job. Sample jobs are never charged.
      </p>
      <p className="mt-3 text-sm">
        <Link href="/payments">
          {listingModel === "directory"
            ? "Directory listing, advertising, connection fees, or credit packs"
            : "Membership, advertising, pay per lead, or credit packs"}
        </Link>
      </p>
      <div className="mt-4 flex gap-3">
        <Link href="/tradie/jobs" className="btn btn-forest">
          {listingModel === "directory" ? "Matching enquiries" : "Matching jobs"}
        </Link>
      </div>
      {error ? <p className="notice mt-6">{error}</p> : null}
      {ready && !profile ? <p className="notice mt-6">Create your profile so matching can use your categories and regions.</p> : null}
      <div className="grid gap-3 mt-6">
        {jobs.map((job) => (
          <article key={job.id} className="card p-4">
            <div className="flex gap-2 mb-1">
              <SampleBadge show={job.is_sample} />
              <StatusBadge status={job.status} />
              <FreeLeadBadge show={!job.is_sample && job.lead_credits === 0} />
            </div>
            <p className="font-semibold">{job.title}</p>
            <p className="muted text-sm">
              <TradeLabel slug={job.trade_slug} fallback={tradeName(job.trade_slug)} /> · {job.suburb}, {job.region} ·{" "}
              {job.property_kind === "commercial" ? "Commercial" : "Residential"} ·{" "}
              {job.payment_schedule === "stages" ? "Stage payments" : "One payment"} ·{" "}
              {moneyRange(job.budget_min, job.budget_max, job.region, job.country)}
            </p>
            <p className="muted text-sm mt-1">
              Up to {job.max_quotes ?? 3} quotes
              {typeof job.quote_count === "number" ? ` · ${job.quote_count} received` : ""}
              {typeof job.lead_credits === "number"
                ? job.lead_credits === 0
                  ? " · Free lead"
                  : ` · ${job.lead_credits} credit${job.lead_credits === 1 ? "" : "s"} to ${listingModel === "directory" ? "respond" : "accept"}`
                : ""}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href={demo ? `/demo/jobs/${job.id}` : `/jobs/${job.id}`} className="btn btn-primary">
                {demo ? t("demoViewJob") : "Open job"}
              </Link>
              {demo ? null : (
                <Link href={`/clients/${job.customer_id}`} className="btn btn-ghost">
                  {t("viewClientInfo")}
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
