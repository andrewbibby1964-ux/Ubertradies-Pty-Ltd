"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { StatusBadge } from "@/components/Badges";
import { CategoryOptions } from "@/components/CategoryOptions";
import { TradeLabel } from "@/components/CatalogLabel";
import { FoundingJobsEmptyClient } from "@/components/FoundingJobsEmptyClient";
import { useI18n } from "@/components/I18nProvider";
import { LIVE_COUNTRIES, tradeName } from "@/lib/constants";
import { moneyRange } from "@/lib/format";
import type { PublicJob } from "@/lib/public-jobs";

export function OpenJobsBoard({ embedded = false }: { embedded?: boolean }) {
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const country = searchParams.get("country") || "";
  const trade = searchParams.get("trade") || "";
  const [jobs, setJobs] = useState<PublicJob[]>([]);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  function updateFilters(next: { country?: string; trade?: string }) {
    const params = new URLSearchParams(searchParams.toString());
    const nextCountry = next.country ?? country;
    const nextTrade = next.trade ?? trade;
    if (nextCountry) params.set("country", nextCountry);
    else params.delete("country");
    if (nextTrade) params.set("trade", nextTrade);
    else params.delete("trade");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (country) params.set("country", country);
    if (trade) params.set("trade", trade);
    const query = params.toString();
    fetch(`/api/jobs/open${query ? `?${query}` : ""}`)
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(data.error || t("couldNotLoadJobs"));
          setReady(true);
          return;
        }
        setJobs(data.jobs || []);
        setError("");
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) {
          setError(t("couldNotLoadJobs"));
          setReady(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [country, trade, t]);

  const countries = useMemo(() => [...LIVE_COUNTRIES].sort((a, b) => a.localeCompare(b)), []);

  return (
    <div className={embedded ? "py-2" : "shell py-10"}>
      {embedded ? <h2 className="text-3xl">{t("openJobsTitle")}</h2> : <h1 className="text-4xl">{t("openJobsTitle")}</h1>}
      <p className="muted mt-2 max-w-3xl leading-7">{t("openJobsLead")}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/jobs/new" className="btn btn-primary">
          {t("postJob")}
        </Link>
        <Link href="/register?role=provider" className="btn btn-forest">
          {t("listSkill")}
        </Link>
        <Link href="/login?next=/tradie/jobs" className="btn btn-ghost">
          {t("signInToQuote")}
        </Link>
      </div>
      <form className="card mt-6 p-4 grid gap-3 md:grid-cols-2" onSubmit={(event) => event.preventDefault()}>
        <label className="field">
          <span>{t("searchCategory")}</span>
          <select className="input" value={trade} onChange={(event) => updateFilters({ trade: event.target.value })}>
            <CategoryOptions includeAll />
          </select>
        </label>
        <label className="field">
          <span>{t("openJobsFilterCountry")}</span>
          <select className="input" value={country} onChange={(event) => updateFilters({ country: event.target.value })}>
            <option value="">{t("searchAllCountries")}</option>
            {countries.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </form>
      {error ? <p className="notice mt-6">{error}</p> : null}
      {ready && jobs.length === 0 && !error ? <FoundingJobsEmptyClient /> : null}
      <div className="grid gap-3 mt-6">
        {jobs.map((job) => (
          <article key={job.id} className="card p-4">
            <div className="flex gap-2 mb-1">
              <StatusBadge status={job.status} />
            </div>
            <p className="font-semibold">{job.title}</p>
            <p className="muted text-sm">
              <TradeLabel slug={job.trade_slug} fallback={tradeName(job.trade_slug)} /> · {job.suburb}, {job.region}
              {job.country ? `, ${job.country}` : ""} · {moneyRange(job.budget_min, job.budget_max, job.region, job.country)}
            </p>
            <p className="mt-2 text-sm leading-6">{job.description}</p>
            <div className="mt-3">
              <Link href={`/jobs/${job.id}`} className="btn btn-primary">
                {t("viewOpenJob")}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
