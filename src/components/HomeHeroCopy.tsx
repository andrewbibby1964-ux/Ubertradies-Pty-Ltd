"use client";

import { useI18n } from "./I18nProvider";
import Link from "next/link";

export function HomeHeroCopy({ showTradieEntry = false }: { showTradieEntry?: boolean }) {
  const { t } = useI18n();
  return (
    <div className="home-hero">
      <div className="home-hero-copy">
        <h1 className="home-hero-title text-3xl sm:text-4xl md:text-5xl leading-[1.12]">{t("easyHeroTitle")}</h1>
        <p className="home-hero-tagline mt-2 text-base font-semibold">{t("homeMarketplaceTagline")}</p>
        <p className="home-hero-lead mt-3 text-lg leading-8">{t("easyHeroLead")}</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Link href="/jobs/new" className="card home-choice p-5 no-underline">
            <p className="text-sm font-semibold uppercase tracking-wide">{t("homeNeedJobKicker")}</p>
            <h2 className="text-2xl mt-2">{t("homeNeedTradieTitle")}</h2>
            <p className="mt-2 leading-7">{t("homeNeedTradieBody")}</p>
          </Link>
          <Link href={showTradieEntry ? "/tradie/jobs" : "/grow"} className="card home-choice p-5 no-underline">
            <p className="text-sm font-semibold uppercase tracking-wide">{t("homeOfferServicesKicker")}</p>
            <h2 className="text-2xl mt-2">{t("homeImTradieTitle")}</h2>
            <p className="mt-2 leading-7">{t("homeImTradieBody")}</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
