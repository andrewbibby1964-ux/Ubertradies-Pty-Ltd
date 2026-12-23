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
        setError(jobsData.error || t("couldNotLoadJobs"));
        setReady(true);
        return;
      }
      setJobs(jobsData.jobs || []);
      setProfile(jobsData.profile || null);
      setAdvertising(Boolean(jobsData.advertising));
      setLeadCredits(typeof jobsData.leadCredits === "number" ? jobsData.leadCredits : 0);
      setListingModel(jobsData.listingModel === "directory" ? "directory" : "trade");
      setReady(true);
    }
    load().catch(() => {
      if (!cancelled) {
        setError(t("couldNotLoadJobs"));
        setReady(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [router, t]);

  return (
    <div className="shell py-10">
      <h1 className="text-4xl">{listingModel === "directory" ? t("directoryModel") : t("matchingOpenJobs")}</h1>
      <p className="muted mt-2 leading-7">
        {listingModel === "directory" ? t("directoryJobsLead") : t("matchingJobsLead")}{" "}
        {advertising
          ? t("advertisingUnlimited")
          : listingModel === "directory"
            ? t(leadCredits === 1 ? "directoryLeadCost" : "directoryLeadCostPlural", { count: leadCredits })
            : t(leadCredits === 1 ? "tradeLeadCost" : "tradeLeadCostPlural", { count: leadCredits })}{" "}
        {t("noCommissionSample")}
      </p>
      <p className="mt-3 text-sm">
        <Link href="/payments">
          {listingModel === "directory" ? t("directoryPaymentsLink") : t("tradePaymentsLink")}
        </Link>
      </p>
      <div className="mt-4 flex gap-3">
        <Link href="/tradie/jobs" className="btn btn-forest">
          {listingModel === "directory" ? t("matchingEnquiries") : t("matchingJobsCta")}
        </Link>
        <Link href="/jobs" className="btn btn-ghost">
          {t("browseOpenJobs")}
        </Link>
      </div>
      {error ? <p className="notice mt-6">{error}</p> : null}
      {ready && !profile ? <p className="notice mt-6">{t("createProfileToMatch")}</p> : null}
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
              {job.property_kind === "commercial" ? t("jobCommercial") : t("jobResidential")} ·{" "}
              {job.payment_schedule === "stages" ? t("jobStagePayments") : t("jobOnePayment")} ·{" "}
              {moneyRange(job.budget_min, job.budget_max, job.region, job.country)}
            </p>
            <p className="muted text-sm mt-1">
              {t("upToQuotes", { count: job.max_quotes ?? 3 })}
              {typeof job.quote_count === "number" ? ` · ${t("quotesReceived", { count: job.quote_count })}` : ""}
              {typeof job.lead_credits === "number"
                ? job.lead_credits === 0
                  ? ` · ${t("freeLead")}`
                  : ` · ${t(
                      listingModel === "directory"
                        ? job.lead_credits === 1
                          ? "creditsToRespond"
                          : "creditsToRespondPlural"
                        : job.lead_credits === 1
                          ? "creditsToAccept"
                          : "creditsToAcceptPlural",
                      { count: job.lead_credits },
                    )}`
                : ""}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href={`/jobs/${job.id}`} className="btn btn-primary">
                {t("viewOpenJob")}
              </Link>
              <Link href={`/clients/${job.customer_id}`} className="btn btn-ghost">
                {t("viewClientInfo")}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
