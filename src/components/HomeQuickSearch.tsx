"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AUSTRALIAN_STATES } from "@/lib/constants";
import { homeQuickSearchTarget } from "@/lib/home-quick-search";
import { useI18n } from "./I18nProvider";

export function HomeQuickSearch() {
  const { t } = useI18n();
  const router = useRouter();
  const [trade, setTrade] = useState("");
  const [location, setLocation] = useState("");
  const [state, setState] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = homeQuickSearchTarget({ trade, location });
    if (!state) {
      router.push(target.href);
      return;
    }
    const url = new URL(target.href, "https://ubertradies.site");
    url.searchParams.set("state", state);
    router.push(`${url.pathname}${url.search}`);
  }

  return (
    <section className="shell home-wide home-quick-search-wrap" aria-labelledby="home-quick-search-title">
      <div className="home-quick-search-grid">
        <form className="card home-quick-search" action="/tradies" method="get" onSubmit={onSubmit}>
          <h2 id="home-quick-search-title" className="home-quick-search-title">
            {t("quickSearchTitle")}
          </h2>
          <p className="muted home-quick-search-lead">{t("homeSearchLead")}</p>
          <div className="home-quick-search-fields">
            <label className="field">
              <span>{t("homeSearchTrade")}</span>
              <input
                className="input tap-target"
                name="q"
                value={trade}
                onChange={(event) => setTrade(event.target.value)}
                placeholder={t("quickSearchTradePlaceholder")}
                autoComplete="off"
                enterKeyHint="search"
              />
            </label>
            <label className="field">
              <span>{t("homeSearchSuburb")}</span>
              <input
                className="input tap-target"
                name="suburb"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder={t("quickSearchLocationPlaceholder")}
                autoComplete="postal-code"
                enterKeyHint="search"
              />
            </label>
            <label className="field">
              <span>{t("homeSearchState")}</span>
              <select className="input tap-target" name="state" value={state} onChange={(event) => setState(event.target.value)}>
                <option value="">{t("homeSearchAnyState")}</option>
                {AUSTRALIAN_STATES.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <button className="btn btn-primary home-quick-search-submit tap-target" type="submit">
              {t("quickSearchSubmit")}
            </button>
          </div>
        </form>
        <aside className="card home-tradie-callout">
          <p className="home-tradie-callout-kicker">{t("areYouATradieTitle")}</p>
          <p className="home-tradie-callout-body">{t("homeRegisterFreeBody")}</p>
          <Link href="/register?role=provider" className="btn btn-forest home-tradie-callout-cta tap-target">
            {t("homeRegisterFree")}
          </Link>
          <Link href="/founding-tradies" className="btn btn-ghost mt-3 tap-target">
            {t("foundingCampaignCta")}
          </Link>
        </aside>
      </div>
    </section>
  );
}
