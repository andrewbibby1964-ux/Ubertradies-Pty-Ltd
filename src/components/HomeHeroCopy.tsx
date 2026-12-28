"use client";

import { CategoryOptions } from "@/components/CategoryOptions";
import { HomeHeroPhotos } from "@/components/HomePhotos";
import { LIVE_COUNTRIES } from "@/lib/constants";
import { useI18n } from "./I18nProvider";
import Link from "next/link";

export function HomeHeroCopy({ showTradieEntry = false }: { showTradieEntry?: boolean }) {
  const { t } = useI18n();
  return (
    <div className="home-hero">
      <div className="home-hero-top">
        <div className="home-hero-copy">
          <h1 className="home-hero-title text-3xl sm:text-4xl md:text-5xl leading-[1.12]">{t("easyHeroTitle")}</h1>
          <div className="home-hero-details">
            <p className="home-hero-lead text-lg leading-8">{t("easyHeroLead")}</p>
            <div className={`mt-5 grid gap-3 pe-16 sm:pe-0${showTradieEntry ? " sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2" : ""}`}>
              <Link href="/#need-workers" className="btn btn-forest w-full text-base">
                {t("needWorkersTitle")}
              </Link>
              {showTradieEntry ? (
                <Link href="/#need-work" className="btn btn-primary w-full text-base">
                  {t("needWorkTitle")}
                </Link>
              ) : null}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <p className="badge badge-ok">{t("heroBadge")}</p>
              <p className="badge badge-info">{t("gateIndependentTitle")}</p>
              <p className="badge badge-muted">{t("guideBadge")}</p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/tradies" className="btn btn-ghost">
                {t("navFindProviders")}
              </Link>
              <Link href="/jobs/new?intent=quote" className="btn btn-ghost">
                {t("postJob")}
              </Link>
              {showTradieEntry ? (
                <Link href="/register?role=provider" className="btn btn-ghost">
                  {t("listSkill")}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
        <HomeHeroPhotos />
      </div>
      <form action="/tradies" className="card home-hero-search grid gap-3 md:grid-cols-3">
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
    </div>
  );
}
