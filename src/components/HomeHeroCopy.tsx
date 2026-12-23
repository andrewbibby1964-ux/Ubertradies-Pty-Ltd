"use client";

import { CategoryOptions } from "@/components/CategoryOptions";
import { LIVE_COUNTRIES } from "@/lib/constants";
import { OPERATOR } from "@/lib/entity";
import { useI18n } from "./I18nProvider";
import Link from "next/link";

export function HomeHeroCopy() {
  const { t } = useI18n();
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <p className="badge badge-ok">{t("heroBadge")}</p>
        <p className="badge badge-info">{t("gateIndependentTitle")}</p>
      </div>
      <h1 className="text-4xl md:text-6xl leading-[1.05]">{t("heroTitle")}</h1>
      <p className="mt-5 text-lg muted max-w-2xl leading-8">
        {t("heroBody")} {OPERATOR.legalName}.
      </p>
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
        <Link href="/#starting-gate" className="btn btn-primary">
          {t("heroOpenGate")}
        </Link>
        <Link href="/#need-workers" className="btn btn-forest">
          {t("needWorkersTitle")}
        </Link>
        <Link href="/#need-work" className="btn btn-ghost">
          {t("needWorkTitle")}
        </Link>
        <Link href="/jobs/new?intent=quote" className="btn btn-ghost">
          {t("postJob")}
        </Link>
        <Link href="/#customer-information" className="btn btn-ghost">
          {t("customerInformationForm")}
        </Link>
        <Link href="/register?role=provider" className="btn btn-ghost">
          {t("listSkill")}
        </Link>
        <Link href="/readiness" className="btn btn-ghost">
          {t("navReadiness")}
        </Link>
        <Link href="/markets" className="btn btn-ghost">
          {t("navMarkets")}
        </Link>
        <Link href="/secretary" className="btn btn-ghost">
          {t("navSecretary")}
        </Link>
        <Link href="/payments" className="btn btn-ghost">
          {t("credits")}
        </Link>
      </div>
    </div>
  );
}
