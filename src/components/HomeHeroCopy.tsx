"use client";

import { CategoryOptions } from "@/components/CategoryOptions";
import { LIVE_COUNTRIES } from "@/lib/constants";
import { useI18n } from "./I18nProvider";
import Link from "next/link";

export function HomeHeroCopy() {
  const { t } = useI18n();
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <p className="badge badge-ok">{t("heroBadge")}</p>
        <p className="badge badge-info">{t("gateIndependentTitle")}</p>
        <p className="badge badge-muted">{t("guideBadge")}</p>
      </div>
      <h1 className="text-4xl md:text-6xl leading-[1.05]">{t("easyHeroTitle")}</h1>
      <div className="mt-5 grid gap-3 pe-16 sm:grid-cols-2 sm:pe-0">
        <Link href="/#need-workers" className="btn btn-forest w-full text-base">
          {t("needWorkersTitle")}
        </Link>
        <Link href="/#need-work" className="btn btn-primary w-full text-base">
          {t("needWorkTitle")}
        </Link>
      </div>
      <p className="mt-5 text-lg muted max-w-2xl leading-8">{t("easyHeroLead")}</p>
      <form action="/tradies" className="card mt-6 p-4 grid gap-3 md:grid-cols-3">
        <label className="field">
          <span>{t("searchCategory")}</span>
          <select className="input" name="trade" defaultValue="">
            <CategoryOptions includeAll />
          </select>
        </label>
        <label className="field">
          <span>{t("searchCountry")}</span>
          <select className="input" name="country" defaultValue="">
            <option value="">{t("searchAllCountries")}</option>
            {LIVE_COUNTRIES.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end">
          <button className="btn btn-primary w-full" type="submit">
            {t("searchSubmit")}
          </button>
        </div>
      </form>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/tradies" className="btn btn-ghost">
          {t("navFindProviders")}
        </Link>
        <Link href="/jobs" className="btn btn-ghost">
          {t("browseOpenJobs")}
        </Link>
        <Link href="/jobs/new?intent=quote" className="btn btn-ghost">
          {t("postJob")}
        </Link>
        <Link href="/register?role=provider" className="btn btn-primary">
          {t("foundingSignupCta")}
        </Link>
        <Link href="/register?role=provider" className="btn btn-ghost">
          {t("listSkill")}
        </Link>
      </div>
    </div>
  );
}
