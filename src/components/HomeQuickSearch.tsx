"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { homeQuickSearchTarget } from "@/lib/home-quick-search";
import { useI18n } from "./I18nProvider";
import { VoiceDictateButton } from "./VoiceDictateButton";

export function HomeQuickSearch({ showTradieEntry = false }: { showTradieEntry?: boolean }) {
  const { t } = useI18n();
  const router = useRouter();
  const [trade, setTrade] = useState("");
  const [location, setLocation] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(homeQuickSearchTarget({ trade, location }).href);
  }

  return (
    <form className="home-quick-search" action="/tradies" method="get" onSubmit={onSubmit} aria-labelledby="home-quick-search-title">
      <h2 id="home-quick-search-title" className="home-quick-search-title">
        {t("homeWhatDoYouNeed")}
      </h2>
      <div className="home-quick-search-fields">
        <label className="field">
          <span className="sr-only">{t("homeSearchTradeSkill")}</span>
          <span className="home-quick-search-trade">
            <input
              className="input tap-target"
              name="q"
              value={trade}
              onChange={(event) => setTrade(event.target.value)}
              placeholder={t("homeSearchTradePlaceholder")}
              autoComplete="off"
              enterKeyHint="search"
            />
            <VoiceDictateButton label={t("dictateTrade")} onText={setTrade} />
          </span>
        </label>
        <label className="field">
          <span className="sr-only">{t("homeSearchLocation")}</span>
          <input
            className="input tap-target"
            name="suburb"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder={t("homeSearchSuburbPlaceholder")}
            autoComplete="postal-code"
            enterKeyHint="search"
          />
        </label>
        <button className="btn btn-primary home-quick-search-submit tap-target" type="submit">
          {t("homeFindATradie")}
        </button>
      </div>
      <Link href="/jobs/new" className="btn btn-ghost home-register-business tap-target">
        {t("postAJobPrimaryCta")}
      </Link>
      <Link
        href={showTradieEntry ? "/tradie/jobs" : "/register?role=provider"}
        className="btn btn-ghost home-register-business tap-target"
      >
        {t(showTradieEntry ? "openJobs" : "homeRegisterBusiness")}
      </Link>
      <p className="home-post-jobs-free">{t("homePostJobsFree")}</p>
    </form>
  );
}
