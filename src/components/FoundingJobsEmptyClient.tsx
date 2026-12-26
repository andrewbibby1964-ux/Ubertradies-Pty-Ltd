"use client";

import Link from "next/link";
import { useI18n } from "@/components/I18nProvider";

export function FoundingJobsEmptyClient() {
  const { t } = useI18n();
  return (
    <div className="notice mt-6 grid gap-3">
      <h2 className="text-3xl">{t("foundingJobsTitle")}</h2>
      <p className="leading-7">{t("foundingJobsLead")}</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/post-job" className="btn btn-primary">
          {t("foundingJobsCta")}
        </Link>
        <Link href="/tradies" className="btn btn-ghost">
          {t("navFindProviders")}
        </Link>
      </div>
    </div>
  );
}
