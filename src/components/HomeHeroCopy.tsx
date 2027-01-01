"use client";

import { HomeQuickSearch } from "./HomeQuickSearch";
import { useI18n } from "./I18nProvider";

export function HomeHeroCopy({ showTradieEntry = false }: { showTradieEntry?: boolean }) {
  const { t } = useI18n();
  return (
    <div className="home-hero home-hero-direct">
      <div className="home-hero-copy">
        <p className="home-hero-brand">{t("homeBrandName")}</p>
        <h1 className="home-hero-title text-3xl sm:text-4xl md:text-5xl leading-[1.12]">{t("easyHeroTitle")}</h1>
        <p className="home-hero-lead mt-3 text-lg leading-8">{t("homeDirectSubline")}</p>
        <div className="home-hero-search">
          <HomeQuickSearch showTradieEntry={showTradieEntry} />
        </div>
      </div>
    </div>
  );
}
