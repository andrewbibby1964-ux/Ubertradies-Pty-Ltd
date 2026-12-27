"use client";

import Link from "next/link";
import { SampleBadge } from "@/components/Badges";
import { useI18n } from "@/components/I18nProvider";
import { DEMO_POSTING_EXAMPLES } from "@/lib/demo-jobs";
import type { Job } from "@/lib/types";
import { tradeName } from "@/lib/constants";

export function DemoCustomerHub({ jobs }: { jobs: Job[] }) {
  const { t } = useI18n();
  return (
    <div className="mt-8 grid gap-6">
      <p className="notice leading-7">
        <SampleBadge show /> {t("demoDashboardNotice")}
      </p>
      <section>
        <h2 className="text-2xl">{t("demoCustomerExamplesTitle")}</h2>
        <div className="grid-cards mt-4">
          {DEMO_POSTING_EXAMPLES.map((item) => (
            <Link key={item.trade} href={item.href} className="card p-5 no-underline">
              <p className="text-sm font-semibold text-[var(--forest)]">{tradeName(item.trade)}</p>
              <p className="mt-2 text-sm font-semibold">{t("postJob")}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="card p-5">
        <h2 className="text-2xl">{t("demoCustomerHowTitle")}</h2>
        <p className="muted mt-2 leading-7">{t("demoCustomerHowBody")}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/jobs/new" className="btn btn-primary">
            {t("postJob")}
          </Link>
          <Link href="/how-it-works" className="btn btn-ghost">
            {t("demoOpenInfo")}
          </Link>
          <Link href="/faq" className="btn btn-ghost">
            {t("demoOpenFaq")}
          </Link>
          <Link href="/readiness" className="btn btn-ghost">
            {t("demoOpenReadiness")}
          </Link>
          <Link href="/contact" className="btn btn-ghost">
            {t("demoOpenContact")}
          </Link>
          <Link href="/demo/tradies" className="btn btn-ghost">
            {t("demoProvidersTitle")}
          </Link>
        </div>
      </section>
      <section>
        <h2 className="text-2xl">{t("demoCustomerTitle")}</h2>
        <p className="muted mt-2 leading-7">{t("demoCustomerLead")}</p>
        <div className="grid gap-3 mt-4">
          {jobs.map((job) => (
            <Link key={job.id} href={`/demo/jobs/${job.id}`} className="card p-4 no-underline">
              <div className="flex gap-2 mb-1">
                <SampleBadge show />
              </div>
              <p className="font-semibold">{job.title}</p>
              <p className="muted text-sm">
                {tradeName(job.trade_slug)} · {job.suburb}, {job.region}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
