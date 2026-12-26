"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import {
  AFTER_HOURS_BENCHMARKS,
  BENCHMARK_CITIES,
  CITY_RATE_ROWS,
  LEAD_COST_BANDS,
  TRADITIONAL_SHARED_LEAD_PLATFORMS,
  UBER_TRADIES_PUBLISHED_PRICING,
  cityRateForTrade,
  filterCityRateRows,
  filterPricingTierTrades,
  filterRateIndexTrades,
  leadCostBand,
  postJobHref,
  registerTradeHref,
  type BenchmarkCity,
  type CityRateRow,
  type PricingTierTrade,
  type RateIndexTrade,
} from "@/lib/benchmarks";

function cityKindLabel(
  kind: CityRateRow["kind"],
  t: (key: "benchmarksCityStarting" | "benchmarksCityAverage" | "benchmarksCityHourlyRange") => string,
) {
  switch (kind) {
    case "starting":
      return t("benchmarksCityStarting");
    case "average":
      return t("benchmarksCityAverage");
    case "hourly-range":
      return t("benchmarksCityHourlyRange");
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}

function englishArticle(tradeName: string): string {
  return /^(?:[aeiou]|hvac\b)/i.test(tradeName.trim()) ? "an" : "a";
}

function TradeActions({
  tradeName,
  tradeSlug,
  specialtySlug,
}: {
  tradeName: string;
  tradeSlug: string;
  specialtySlug: string;
}) {
  const { t, locale } = useI18n();
  const article = locale === "en" ? englishArticle(tradeName) : "";
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <Link href={postJobHref(tradeSlug, specialtySlug)} className="btn btn-primary text-sm">
        {t("benchmarksPostTradeJob", { trade: tradeName, article })}
      </Link>
      <Link href={registerTradeHref(tradeSlug, specialtySlug)} className="btn btn-forest text-sm">
        {t("benchmarksJoinTrade", { trade: tradeName, article })}
      </Link>
    </div>
  );
}

function RateCard({
  trade,
  city,
}: {
  trade: RateIndexTrade;
  city: BenchmarkCity | "";
}) {
  const { t } = useI18n();
  const tradeName = t(trade.nameKey);
  const band = leadCostBand(trade.leadBand);
  const cityRate = cityRateForTrade(trade.id, city);
  const cityRow = CITY_RATE_ROWS.find((row) => row.tradeId === trade.id);

  return (
    <article className="card p-5" id={`rate-${trade.id}`}>
      <h3 className="text-2xl">{tradeName}</h3>
      <dl className="mt-3 grid gap-2 text-sm leading-6">
        <div>
          <dt className="muted">{t("benchmarksHourlyRate")}</dt>
          <dd className="font-semibold">
            {trade.hourly}
            {trade.typicalHourly ? ` · ${t("benchmarksTypical")} ${trade.typicalHourly}` : ""}
          </dd>
        </div>
        {trade.callOut ? (
          <div>
            <dt className="muted">{t("benchmarksCallOut")}</dt>
            <dd className="font-semibold">
              {trade.callOut}
              {trade.typicalCallOut ? ` · ${t("benchmarksTypical")} ${trade.typicalCallOut}` : ""}
            </dd>
          </div>
        ) : null}
        {trade.minimum ? (
          <div>
            <dt className="muted">{t("benchmarksMinCharge")}</dt>
            <dd className="font-semibold">{trade.minimum}</dd>
          </div>
        ) : null}
        {trade.dayRate ? (
          <div>
            <dt className="muted">{t("benchmarksDayRate")}</dt>
            <dd className="font-semibold">
              {trade.dayRate}
              {trade.typicalDayRate ? ` · ${t("benchmarksTypical")} ${trade.typicalDayRate}` : ""}
            </dd>
          </div>
        ) : null}
        {trade.quoteBasis ? (
          <div>
            <dt className="muted">{t("benchmarksQuoteBasis")}</dt>
            <dd className="font-semibold">{trade.quoteBasis}</dd>
          </div>
        ) : null}
        <div>
          <dt className="muted">{t("benchmarksAwardMin")}</dt>
          <dd className="font-semibold">{trade.awardMin}</dd>
        </div>
        {city && cityRate && cityRow ? (
          <div>
            <dt className="muted">
              {t("benchmarksCityRate")} · {city} · {cityKindLabel(cityRow.kind, t)}
            </dt>
            <dd className="font-semibold">{cityRate}</dd>
          </div>
        ) : null}
        <div>
          <dt className="muted">{t("benchmarksLeadCost")}</dt>
          <dd className="font-semibold">
            {band.shared} · {band.exclusive}
          </dd>
        </div>
      </dl>
      <TradeActions tradeName={tradeName} tradeSlug={trade.tradeSlug} specialtySlug={trade.specialtySlug} />
    </article>
  );
}

function PricingCard({ trade }: { trade: PricingTierTrade }) {
  const { t } = useI18n();
  const tradeName = t(trade.nameKey);
  const band = leadCostBand(trade.leadBand);
  return (
    <article className="card p-5">
      <h3 className="text-2xl">{tradeName}</h3>
      <dl className="mt-3 grid gap-2 text-sm leading-6 sm:grid-cols-3">
        <div>
          <dt className="muted">{t("benchmarksEntry")}</dt>
          <dd className="font-semibold">{trade.entry}</dd>
        </div>
        <div>
          <dt className="muted">{t("benchmarksMarket")}</dt>
          <dd className="font-semibold">{trade.market}</dd>
        </div>
        <div>
          <dt className="muted">{t("benchmarksPremium")}</dt>
          <dd className="font-semibold">{trade.premium}</dd>
        </div>
      </dl>
      <p className="muted mt-3 text-sm leading-6">
        {t("benchmarksLeadCost")}: {band.shared} · {band.exclusive}
      </p>
      <TradeActions tradeName={tradeName} tradeSlug={trade.tradeSlug} specialtySlug={trade.specialtySlug} />
    </article>
  );
}

export function BenchmarksHub() {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState<BenchmarkCity | "">("");

  const rateTrades = useMemo(() => filterRateIndexTrades(query), [query]);
  const pricingTrades = useMemo(() => filterPricingTierTrades(query), [query]);
  const cityRows = useMemo(() => filterCityRateRows(query), [query]);
  return (
    <div>
      <form className="card mt-6 grid gap-4 p-5 md:grid-cols-[1fr_16rem]" onSubmit={(event) => event.preventDefault()}>
        <label className="grid gap-2 text-sm font-semibold">
          {t("benchmarksSearchLabel")}
          <input
            className="input"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("benchmarksSearchPlaceholder")}
            autoComplete="off"
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold">
          {t("benchmarksCityLabel")}
          <select
            className="input"
            value={city}
            onChange={(event) => setCity(event.target.value as BenchmarkCity | "")}
          >
            <option value="">{t("benchmarksAllCities")}</option>
            {BENCHMARK_CITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </form>

      {rateTrades.length === 0 && pricingTrades.length === 0 ? (
        <p className="notice mt-6 leading-7">{t("benchmarksNoResults")}</p>
      ) : null}

      <section className="mt-10" aria-labelledby="rate-index-heading">
        <h2 id="rate-index-heading" className="text-3xl">
          {t("benchmarksRateIndexTitle")}
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">{t("benchmarksRateIndexLead")}</p>
        <p className="muted mt-2 text-sm leading-6">{t("benchmarksSourceWebBlend")}</p>
        {rateTrades.length > 0 ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {rateTrades.map((trade) => (
              <RateCard key={trade.id} trade={trade} city={city} />
            ))}
          </div>
        ) : null}
      </section>

      <section className="mt-12" aria-labelledby="city-heading">
        <h2 id="city-heading" className="text-3xl">
          {t("benchmarksCityTitle")}
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">{t("benchmarksCityLead")}</p>
        <p className="muted mt-2 text-sm leading-6">{t("benchmarksSourceWebBlend")}</p>
        <div className="benchmark-table-wrap mt-6">
          <table className="benchmark-table">
            <thead>
              <tr>
                <th scope="col">{t("benchmarksSearchLabel")}</th>
                {(city ? [city] : BENCHMARK_CITIES).map((item) => (
                  <th key={item} scope="col">
                    {item}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cityRows.map((row) => (
                <tr key={row.tradeId}>
                  <th scope="row">
                    {t(row.nameKey)}
                    <span className="muted block text-xs font-normal">{cityKindLabel(row.kind, t)}</span>
                  </th>
                  {(city ? [city] : BENCHMARK_CITIES).map((item) => (
                    <td key={item}>{row.rates[item]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12" aria-labelledby="pricing-heading">
        <h2 id="pricing-heading" className="text-3xl">
          {t("benchmarksPricingTitle")}
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">{t("benchmarksPricingLead")}</p>
        <p className="muted mt-2 text-sm leading-6">{t("benchmarksSourceTradieScaler")}</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {pricingTrades.map((trade) => (
            <PricingCard key={trade.id} trade={trade} />
          ))}
        </div>
        <div className="card mt-6 p-5">
          <h3 className="text-2xl">{t("benchmarksAfterHoursTitle")}</h3>
          <dl className="mt-3 grid gap-2 text-sm leading-6">
            <div>
              <dt className="muted">{t("benchmarksStandardCallOut")}</dt>
              <dd className="font-semibold">{AFTER_HOURS_BENCHMARKS.standardCallOut}</dd>
            </div>
            <div>
              <dt className="muted">{t("benchmarksAfterHours")}</dt>
              <dd className="font-semibold">{AFTER_HOURS_BENCHMARKS.afterHours}</dd>
            </div>
            <div>
              <dt className="muted">{t("benchmarksEmergency")}</dt>
              <dd className="font-semibold">{AFTER_HOURS_BENCHMARKS.emergency}</dd>
            </div>
            <div>
              <dt className="muted">{t("benchmarksPublicHoliday")}</dt>
              <dd className="font-semibold">{AFTER_HOURS_BENCHMARKS.publicHolidays}</dd>
            </div>
          </dl>
          <p className="notice mt-4 leading-7">{t("benchmarksBestPractice")}</p>
        </div>
      </section>

      <section className="mt-12" aria-labelledby="leads-heading">
        <h2 id="leads-heading" className="text-3xl">
          {t("benchmarksLeadCostTitle")}
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">{t("benchmarksLeadCostLead")}</p>
        <p className="muted mt-2 text-sm leading-6">{t("benchmarksSourceClickSmith")}</p>
        <div className="benchmark-table-wrap mt-6">
          <table className="benchmark-table">
            <thead>
              <tr>
                <th scope="col">{t("benchmarksJobValue")}</th>
                <th scope="col">{t("benchmarksSharedLead")}</th>
                <th scope="col">{t("benchmarksExclusiveLead")}</th>
              </tr>
            </thead>
            <tbody>
              {LEAD_COST_BANDS.map((band) => (
                <tr key={band.id}>
                  <th scope="row">{band.label}</th>
                  <td>{band.shared}</td>
                  <td>{band.exclusive}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <article className="card p-5">
            <h3 className="text-2xl">{t("benchmarksTraditionalPlatforms")}</h3>
            <p className="muted mt-3 leading-7">
              {TRADITIONAL_SHARED_LEAD_PLATFORMS.example}: {TRADITIONAL_SHARED_LEAD_PLATFORMS.membership};{" "}
              {TRADITIONAL_SHARED_LEAD_PLATFORMS.sharedConnection} ({TRADITIONAL_SHARED_LEAD_PLATFORMS.sharedWith}).
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-2xl">{t("benchmarksUberTradiesPricing")}</h3>
            <ul className="muted mt-3 grid gap-2 leading-7">
              <li>
                Yearly lead credit packs from {UBER_TRADIES_PUBLISHED_PRICING.yearlyFrom} –{" "}
                {UBER_TRADIES_PUBLISHED_PRICING.yearlyTo}; unlimited postcodes.
              </li>
              <li>Annual Unlimited Lead Pack: {UBER_TRADIES_PUBLISHED_PRICING.annualUnlimited}.</li>
              <li>
                Pay per lead: {UBER_TRADIES_PUBLISHED_PRICING.payPerLeadDiscount};{" "}
                {UBER_TRADIES_PUBLISHED_PRICING.priorityWindow} for lead-pack buyers.
              </li>
              <li>{UBER_TRADIES_PUBLISHED_PRICING.staleLeadDrop}.</li>
              <li>{UBER_TRADIES_PUBLISHED_PRICING.stripeCurrencies}.</li>
              <li>{t("benchmarksUponNote")}</li>
            </ul>
            <p className="mt-4">
              <Link href="/pricing" className="font-semibold">
                {t("navCredits")}
              </Link>
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
