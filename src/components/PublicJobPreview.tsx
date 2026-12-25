"use client";

import Link from "next/link";
import { SampleBadge, StatusBadge } from "@/components/Badges";
import { TradeLabel } from "@/components/CatalogLabel";
import { useI18n } from "@/components/I18nProvider";
import { tradeName } from "@/lib/constants";
import { moneyRange } from "@/lib/format";
import type { PublicJob } from "@/lib/public-jobs";

export function PublicJobPreview({
  job,
  signedInRole,
}: {
  job: PublicJob;
  signedInRole?: string | null;
}) {
  const { t } = useI18n();
  const signedIn = Boolean(signedInRole);

  return (
    <div className="shell py-10 max-w-3xl">
      <div className="flex gap-2 mb-3">
        <SampleBadge show={job.is_sample} />
        <StatusBadge status={job.status} />
      </div>
      <h1 className="text-4xl">{job.title}</h1>
      <p className="muted mt-3 leading-7">{t("publicJobLead")}</p>
      {job.is_sample ? <p className="notice mt-4 leading-7">{t("sampleDemoNote")}</p> : null}
      <p className="mt-4 text-sm">
        <TradeLabel slug={job.trade_slug} fallback={tradeName(job.trade_slug)} /> · {job.suburb}, {job.region}
        {job.country ? `, ${job.country}` : ""}
      </p>
      <p className="mt-2">{moneyRange(job.budget_min, job.budget_max, job.region, job.country)}</p>
      <p className="mt-4 leading-7">{job.description}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        {signedInRole === "tradie" ? (
          <Link href="/tradie/jobs" className="btn btn-primary">
            {t("matchingOpenJobs")}
          </Link>
        ) : signedIn ? (
          <Link href="/dashboard" className="btn btn-primary">
            {t("navDashboard")}
          </Link>
        ) : (
          <Link href={`/login?next=/jobs/${job.id}`} className="btn btn-primary">
            {t("signInToQuote")}
          </Link>
        )}
        <Link href="/register?role=provider" className="btn btn-ghost">
          {t("listSkill")}
        </Link>
        <Link href="/jobs" className="btn btn-ghost">
          {t("browseOpenJobs")}
        </Link>
      </div>
    </div>
  );
}
