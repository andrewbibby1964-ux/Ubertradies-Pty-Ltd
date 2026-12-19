import { RegionOptions } from "@/components/RegionOptions";
import { TradieCard } from "@/components/TradieCard";
import { AU_LAUNCH_REGIONS, AVAILABILITY, TRADES, isInternationalRegion, marketForRegion } from "@/lib/constants";
import { listTradies } from "@/lib/queries";

export default async function TradiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const trade = typeof params.trade === "string" ? params.trade : "";
  const region = typeof params.region === "string" ? params.region : "";
  const availability = typeof params.availability === "string" ? params.availability : "";
  const minRating = typeof params.minRating === "string" ? Number(params.minRating) : 0;
  const q = typeof params.q === "string" ? params.q : "";
  const market = region ? marketForRegion(region) : undefined;
  const tradies = await listTradies({
    trade: trade || undefined,
    region: region || undefined,
    regions: region ? undefined : [...AU_LAUNCH_REGIONS],
    availability: availability || undefined,
    minRating: Number.isFinite(minRating) ? minRating : 0,
    q: q || undefined,
  });

  return (
    <div className="shell py-10">
      <h1 className="text-4xl">Find a tradie</h1>
      <p className="muted mt-2 max-w-2xl leading-7">
        Primary discovery is Sydney, Central Coast, and Newcastle, NSW. Filter synthetic sample listings by trade,
        region, availability, and rating. Wider Australia and the global catalogue are available in the region list for
        private/team testing.
      </p>
      {region && isInternationalRegion(region) ? (
        <p className="notice mt-4">
          {region}
          {market ? ` (${market.country}, ${market.currency})` : ""} is in the global catalogue for private/team
          testing. These listings are synthetic samples. Public cross-border launch stays held.
        </p>
      ) : null}
      <form className="card mt-6 p-4 grid gap-3 md:grid-cols-5">
        <label className="field">
          <span>Search</span>
          <input className="input" name="q" defaultValue={q} placeholder="Business or keyword" />
        </label>
        <label className="field">
          <span>Trade</span>
          <select className="input" name="trade" defaultValue={trade}>
            <option value="">All trades</option>
            {TRADES.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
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
        <div className="md:col-span-5">
          <button className="btn btn-primary" type="submit">
            Apply filters
          </button>
        </div>
      </form>
      <p className="mt-6 text-sm muted">
        {tradies.length} {tradies.length === 1 ? "listing" : "listings"}
      </p>
      <div className="grid-cards mt-4">
        {tradies.map((tradie) => (
          <TradieCard key={tradie.id} tradie={tradie} />
        ))}
      </div>
    </div>
  );
}
