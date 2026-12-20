import { CategoryOptions } from "@/components/CategoryOptions";
import { RegionOptions } from "@/components/RegionOptions";
import { TradieCard } from "@/components/TradieCard";
import {
  AUSTRALIAN_STATES,
  AVAILABILITY,
  LIVE_COUNTRIES,
  LIVE_REGIONS,
  isActiveRegion,
  isAustralianStateCode,
  isLiveCountry,
  isTradeSlug,
  marketForRegion,
  regionsForCountry,
  regionsForState,
  stateName,
  tradeName,
} from "@/lib/constants";
import { listTradies } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  const trade = typeof params.trade === "string" && isTradeSlug(params.trade) ? params.trade : "";
  if (trade) {
    const name = tradeName(trade);
    return pageMetadata({
      title: `${name} providers`,
      description: `Browse ${name} listings on Uber Tradies. Compare lawful providers, availability, and ratings across live worldwide markets.`,
      path: `/tradies?trade=${trade}`,
    });
  }
  return pageMetadata({
    title: "Find a provider",
    description:
      "Search Uber Tradies listings by category, country, state, region, availability, and rating. Lawful skills, trades, professions, and businesses are listed worldwide.",
    path: "/tradies",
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
  const market = region ? marketForRegion(region) : undefined;
  const stateRegions = state ? regionsForState(state) : [];
  const countryRegions = country ? regionsForCountry(country) : [];
  const defaultRegions =
    country === "New Zealand"
      ? countryRegions
      : stateRegions.length > 0
        ? stateRegions
        : countryRegions.length > 0
          ? countryRegions
          : [...LIVE_REGIONS];
  const tradies = await listTradies({
    trade: trade || undefined,
    region: region || undefined,
    regions: region ? undefined : defaultRegions,
    availability: availability || undefined,
    minRating: Number.isFinite(minRating) ? minRating : 0,
    q: q || undefined,
  });

  return (
    <div className="shell py-10">
      <h1 className="text-4xl">Find a provider</h1>
      <p className="muted mt-2 max-w-2xl leading-7">
        Default discovery covers live worldwide listings. Australia includes NSW, VIC, QLD, WA, SA, TAS, ACT, and NT,
        with strong Sydney, Central Coast, and Newcastle coverage. New Zealand, the United Kingdom, Canada, the United
        States, and listed world markets are also open. Filter listings by category, country, state, region,
        availability, and rating. Anyone offering lawful work can list a skill, trade, profession, or business,
        including nurses, doctors, engineers, insurance brokers, money brokers, lenders, NDIS providers, trainers,
        teachers, and tradespeople. Legal NDIS work can be listed for Australia. Sample listings stay labelled.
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
            <option value="">All live markets</option>
            {LIVE_COUNTRIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>State or territory</span>
          <select className="input" name="state" defaultValue={state}>
            <option value="">Australian states only</option>
            {AUSTRALIAN_STATES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.code} · {item.name}
              </option>
            ))}
          </select>
        </label>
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
