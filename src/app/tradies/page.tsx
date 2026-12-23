import { CategoryOptions } from "@/components/CategoryOptions";
import { RegionOptions } from "@/components/RegionOptions";
import { TradieCard } from "@/components/TradieCard";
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
import { listTradies } from "@/lib/queries";
import { pageMetadata, tradiesDirectoryCopy, tradiesDirectoryPath } from "@/lib/seo";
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
  const copy = tradiesDirectoryCopy(filters);
  return pageMetadata({
    title: copy.title,
    description: copy.description,
    path: tradiesDirectoryPath(filters),
    index: filters.q === "",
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
  const language = typeof params.language === "string" ? params.language : "";
  const workMode = typeof params.workMode === "string" ? params.workMode : "";
  const market = region ? marketForRegion(region) : undefined;
  const stateRegions = state ? regionsForState(state) : [];
  const tradies = await listTradies({
    trade: trade || undefined,
    region: region || undefined,
    regions: region || country ? undefined : stateRegions.length > 0 ? stateRegions : undefined,
    country: country || undefined,
    language: language || undefined,
    workMode: workMode || undefined,
    availability: availability || undefined,
    minRating: Number.isFinite(minRating) ? minRating : 0,
    q: q || undefined,
  });

  return (
    <div className="shell py-10">
      <h1 className="text-4xl">Find a provider</h1>
      <p className="muted mt-2 max-w-2xl leading-7">
        Default discovery covers local listings in every city and region, plus international and cross-border work
        worldwide. Filter by country, city or region, remote or cross-border work, category, language, availability, and
        rating. Australia and New Zealand remain fully supported, and every other country can list and search. Anyone
        offering lawful work can list a trade, labourer or apprentice role, licensed profession, training service, or
        business. Sample listings stay labelled.
      </p>
      {region && market ? (
        <p className="notice mt-4">
          {region} ({market.country}, {market.currency}) is{" "}
          {isActiveRegion(region) ? "open for live job requests and quotes" : "held until its launch phase opens"}. Sample
          listings stay labelled.
        </p>
      ) : null}
      {!region && country ? (
        <p className="notice mt-4">
          Showing live listings for {country}. Sample listings stay labelled.
          {country === "New Zealand"
            ? " Confirm New Zealand licences with LBP, EWRB, PGDB, or WorkSafe New Zealand as the work requires."
            : ""}
        </p>
      ) : null}
      {!region && country !== "New Zealand" && state ? (
        <p className="notice mt-4">
          Showing live listings for {stateName(state)} ({state}). Sample listings stay labelled.
        </p>
      ) : null}
      <form className="card mt-6 p-4 grid gap-3 md:grid-cols-3 lg:grid-cols-4">
        <label className="field">
          <span>Search</span>
          <input className="input" name="q" defaultValue={q} placeholder="Business or keyword" />
        </label>
        <label className="field">
          <span>Category</span>
          <select className="input" name="trade" defaultValue={trade}>
            <CategoryOptions includeAll />
          </select>
        </label>
        <label className="field">
          <span>Country</span>
          <select className="input" name="country" defaultValue={country}>
            <option value="">All countries</option>
            {LIVE_COUNTRIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        {!country || country === "Australia" ? (
          <label className="field">
            <span>Australian state or territory</span>
            <select className="input" name="state" defaultValue={state}>
              <option value="">All Australian states</option>
              {AUSTRALIAN_STATES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.code} · {item.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label className="field">
          <span>Region</span>
          <select className="input" name="region" defaultValue={region}>
            <RegionOptions includeAll />
          </select>
        </label>
        <label className="field">
          <span>Availability</span>
          <select className="input" name="availability" defaultValue={availability}>
            <option value="">Any</option>
            {AVAILABILITY.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Language</span>
          <input className="input" name="language" defaultValue={language} placeholder="e.g. English, Spanish" />
        </label>
        <label className="field">
          <span>Work mode</span>
          <select className="input" name="workMode" defaultValue={workMode}>
            <option value="">Any</option>
            <option value="onsite">On-site</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="cross_border">Cross-border</option>
            <option value="international">International</option>
          </select>
        </label>
        <label className="field">
          <span>Minimum rating</span>
          <select className="input" name="minRating" defaultValue={String(minRating || "")}>
            <option value="">Any</option>
            <option value="4">4.0+</option>
            <option value="4.5">4.5+</option>
          </select>
        </label>
        <div className="md:col-span-3 lg:col-span-4">
          <button className="btn btn-primary" type="submit">
            Apply filters
          </button>
        </div>
      </form>
      <p className="mt-6 text-sm muted">
        {tradies.length} {tradies.length === 1 ? "listing" : "listings"}
      </p>
      <div className="grid-cards mt-4">
        {tradies.length === 0 ? (
          <p className="notice">
            No listings match these filters. Anyone offering lawful work can register and publish a profile, and
            customers can post a job request.
          </p>
        ) : null}
        {tradies.map((tradie) => (
          <TradieCard key={tradie.id} tradie={tradie} />
        ))}
      </div>
    </div>
  );
}
