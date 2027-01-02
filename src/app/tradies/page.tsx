import Link from "next/link";
import { BenchmarksCta } from "@/components/BenchmarksCta";
import { CategoryOptions } from "@/components/CategoryOptions";
import { RegionOptions } from "@/components/RegionOptions";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { ShareUberTradies } from "@/components/ShareUberTradies";
import { T } from "@/components/T";
import { TradieCard } from "@/components/TradieCard";
import { FoundingTradiesEmpty } from "@/components/FoundingEmptyState";
import { ComplianceCheckNotice } from "@/components/ComplianceCheckNotice";
import { VerifyScopeSummary } from "@/components/VerifyScopeNotice";
import {
  AUSTRALIAN_STATES,
  AVAILABILITY,
  LIVE_COUNTRIES,
  isActiveRegion,
  isAustralianStateCode,
  isLiveCountry,
  isRegion,
  isTradeSlug,
  marketForRegion,
  regionsForState,
  stateName,
  tradeName,
} from "@/lib/constants";
import { resolveQuickSearchLocation } from "@/lib/home-quick-search";
import { listTradies } from "@/lib/queries";
import { pageMetadata, tradiesDirectoryCopy, tradiesDirectoryPath } from "@/lib/seo";
import { SEO_REGION_LANDINGS, SEO_TRADE_LANDINGS, seoRegionPath, seoTradePath } from "@/lib/seo-landings";
import type { Metadata } from "next";

function directoryFilters(params: Record<string, string | string[] | undefined>) {
  const trade = typeof params.trade === "string" && isTradeSlug(params.trade) ? params.trade : "";
  const region = typeof params.region === "string" && isRegion(params.region) ? params.region : "";
  const country = typeof params.country === "string" && isLiveCountry(params.country) ? params.country : "";
  const state = typeof params.state === "string" && isAustralianStateCode(params.state) ? params.state : "";
  return {
    trade,
    tradeName: trade ? tradeName(trade) : "",
    country,
    state,
    stateName: state ? stateName(state) : "",
    region,
    q: typeof params.q === "string" ? params.q.trim() : "",
  };
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const filters = directoryFilters(await searchParams);
  const filtered = Boolean(filters.trade || filters.country || filters.state || filters.region);
  // Keep the main directory indexed, but not filtered pages with nobody listed.
  const hasResults =
    !filtered ||
    (await listTradies({
      trade: filters.trade || undefined,
      region: filters.region || undefined,
      regions: !filters.region && !filters.country && isAustralianStateCode(filters.state) ? regionsForState(filters.state) : undefined,
      country: filters.country || undefined,
    })
      .then((tradies) => tradies.length > 0)
      .catch(() => true));
  const copy = tradiesDirectoryCopy(filters);
  return pageMetadata({
    title: copy.title,
    description: copy.description,
    path: tradiesDirectoryPath(filters),
    index: filters.q === "" && hasResults,
  });
}

export default async function TradiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const trade = typeof params.trade === "string" ? params.trade : "";
  const region = typeof params.region === "string" ? params.region : "";
  const country = typeof params.country === "string" && isLiveCountry(params.country) ? params.country : "";
  const state = typeof params.state === "string" && isAustralianStateCode(params.state) ? params.state : "";
  const availability = typeof params.availability === "string" ? params.availability : "";
  const minRating = typeof params.minRating === "string" ? Number(params.minRating) : 0;
  const q = typeof params.q === "string" ? params.q : "";
  const suburb = typeof params.suburb === "string" ? params.suburb.trim() : "";
  const resolvedLocation = resolveQuickSearchLocation(suburb);
  const language = typeof params.language === "string" ? params.language : "";
  const workMode = typeof params.workMode === "string" ? params.workMode : "";
  const regionFilter = region || resolvedLocation.region;
  const countryFilter = country || resolvedLocation.country;
  const suburbFilter = (resolvedLocation.region || resolvedLocation.country) && !resolvedLocation.suburb ? "" : suburb;
  const market = regionFilter ? marketForRegion(regionFilter) : undefined;
  const stateRegions = state ? regionsForState(state) : [];
  const tradies = await listTradies({
    trade: trade || undefined,
    region: regionFilter || undefined,
    regions: regionFilter || countryFilter ? undefined : stateRegions.length > 0 ? stateRegions : undefined,
    country: countryFilter || undefined,
    language: language || undefined,
    workMode: workMode || undefined,
    availability: availability || undefined,
    minRating: Number.isFinite(minRating) ? minRating : 0,
    q: q || undefined,
    suburb: suburbFilter || undefined,
  });

  return (
    <div className="shell py-10">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Find providers", path: "/tradies" }]} />
      <h1 className="text-4xl">
        <T k="findProvider" />
      </h1>
      <p className="muted mt-2 max-w-2xl leading-7">
        <T k="findProviderLead" />
      </p>
      <BenchmarksCta />
      <div className="mt-4">
        <ComplianceCheckNotice />
        <VerifyScopeSummary />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {SEO_TRADE_LANDINGS.slice(0, 8).map((landing) => (
          <Link key={landing.slug} href={seoTradePath(landing.slug)} className="btn btn-ghost tap-target text-sm">
            {landing.name}
          </Link>
        ))}
        <Link href="/trades" className="btn btn-ghost tap-target text-sm">
          <T k="seoTradeGuides" />
        </Link>
        {SEO_REGION_LANDINGS.map((landing) => (
          <Link key={landing.slug} href={seoRegionPath(landing.slug)} className="btn btn-ghost tap-target text-sm">
            {landing.name}
          </Link>
        ))}
      </div>
      {regionFilter && market ? (
        <p className="notice mt-4">
          <T
            k={isActiveRegion(regionFilter) ? "listingOpenNotice" : "listingHeldNotice"}
            vars={{ region: regionFilter, country: market.country, currency: market.currency }}
          />
        </p>
      ) : null}
      {!regionFilter && country ? (
        <p className="notice mt-4">
          <T k="showingCountryListings" vars={{ country }} />
          {country === "New Zealand" ? <T k="showingNzLicenceNote" /> : null}
          {country === "United Kingdom"
            ? " Confirm United Kingdom requirements with Gas Safe Register, a competent person scheme, HSE, or CSCS as the work requires."
            : null}
        </p>
      ) : null}
      {!regionFilter && (!country || country === "Australia") && state ? (
        <p className="notice mt-4">
          <T k="showingStateListings" vars={{ state: stateName(state), code: state }} />
        </p>
      ) : null}
      <form className="card mt-6 p-4 grid gap-3 md:grid-cols-3 lg:grid-cols-4" aria-label="Filter listings">
        <label className="field">
          <span>
            <T k="searchKeyword" />
          </span>
          <input className="input" name="q" defaultValue={q} />
        </label>
        <label className="field">
          <span>
            <T k="quickSearchLocationLabel" />
          </span>
          <input className="input" name="suburb" defaultValue={suburb} placeholder="" />
        </label>
        <label className="field">
          <span>
            <T k="searchCategory" />
          </span>
          <select className="input" name="trade" defaultValue={trade}>
            <CategoryOptions includeAll />
          </select>
        </label>
        <label className="field">
          <span>
            <T k="searchCountry" />
          </span>
          <select className="input" name="country" defaultValue={country}>
            <option value="">
              <T k="searchAllCountries" />
            </option>
            {LIVE_COUNTRIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        {!country || country === "Australia" ? (
          <label className="field">
            <span>
              <T k="australianState" />
            </span>
            <select className="input" name="state" defaultValue={state}>
              <option value="">
                <T k="allAustralianStates" />
              </option>
              {AUSTRALIAN_STATES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.code} · {item.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label className="field">
          <span>
            <T k="region" />
          </span>
          <select className="input" name="region" defaultValue={regionFilter}>
            <RegionOptions includeAll />
          </select>
        </label>
        <label className="field">
          <span>
            <T k="availability" />
          </span>
          <select className="input" name="availability" defaultValue={availability}>
            <option value="">
              <T k="any" />
            </option>
            {AVAILABILITY.map((item) => (
              <option key={item.value} value={item.value}>
                <T k={item.value === "limited" ? "limited" : item.value === "booked" ? "bookedOut" : "available"} />
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>
            <T k="languageFilter" />
          </span>
          <input className="input" name="language" defaultValue={language} />
        </label>
        <label className="field">
          <span>
            <T k="workModeFilter" />
          </span>
          <select className="input" name="workMode" defaultValue={workMode}>
            <option value="">
              <T k="any" />
            </option>
            <option value="onsite">
              <T k="onsite" />
            </option>
            <option value="remote">
              <T k="remote" />
            </option>
            <option value="hybrid">
              <T k="hybrid" />
            </option>
            <option value="cross_border">
              <T k="crossBorder" />
            </option>
            <option value="international">
              <T k="international" />
            </option>
          </select>
        </label>
        <label className="field">
          <span>
            <T k="minRating" />
          </span>
          <select className="input" name="minRating" defaultValue={String(minRating || "")}>
            <option value="">
              <T k="any" />
            </option>
            <option value="4">4.0+</option>
            <option value="4.5">4.5+</option>
          </select>
        </label>
        <div className="md:col-span-3 lg:col-span-4">
          <button className="btn btn-primary" type="submit">
            <T k="applyFilters" />
          </button>
        </div>
      </form>
      {tradies.length > 0 ? (
        <p className="mt-6 text-sm muted">
          <T
            k={tradies.length === 1 ? "listingCountLive" : "listingCountLivePlural"}
            vars={{ count: tradies.length }}
          />
        </p>
      ) : null}
      {tradies.length === 0 ? (
        <div className="mt-4 grid gap-3">
          <FoundingTradiesEmpty />
          <p className="leading-7">
            <Link href="/founding-tradies" className="font-semibold">
              <T k="foundingCampaignCta" />
            </Link>
          </p>
        </div>
      ) : (
        <div className="grid-cards mt-4">
          {tradies.map((tradie) => (
            <TradieCard key={tradie.id} tradie={tradie} />
          ))}
        </div>
      )}
      <div className="mt-8">
        <ShareUberTradies />
      </div>
    </div>
  );
}
