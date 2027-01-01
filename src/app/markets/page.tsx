import Link from "next/link";
import { LaunchRoadmap } from "@/components/LaunchRoadmap";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { T } from "@/components/T";
import {
  CURRENT_LAUNCH_PHASE,
  LAUNCH_SEQUENCE,
  MARKETS,
  isLivePhase,
  launchSequenceCopy,
  phaseLabel,
  quoteCurrencyCopy,
} from "@/lib/constants";
import { OPERATOR } from "@/lib/entity";
import { tradieCountsByRegion } from "@/lib/queries";
import { COUNTRY_GUIDES } from "@/lib/country-guides";
import { LIVE_COUNTRIES } from "@/lib/constants";
import { localeFromPageSearch } from "@/lib/page-locale";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  return pageMetadata({
    title: "Live markets worldwide",
    description:
      "See live Uber Tradies markets for local work in every city and region, plus international and cross-border jobs worldwide.",
    path: "/markets",
    locale: await localeFromPageSearch(searchParams),
  });
}

export default async function MarketsPage() {
  const counts = await tradieCountsByRegion();
  const countFor = (region: string) => counts.find((row) => row.region === region)?.n ?? 0;

  return (
    <div className="shell py-10">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Markets", path: "/markets" }]} />
      <p className="badge badge-ok">
        <T k="marketsLiveBadge" />
      </p>
      <h1 className="text-4xl mt-4">
        <T k="marketsTitle" />
      </h1>
      <section className="card p-6 mt-6" aria-labelledby="country-select-heading">
        <h2 id="country-select-heading" className="text-2xl">
          Choose a country
        </h2>
        <p className="muted mt-2 leading-7">
          Pick a country to see local currency, trade categories, licensing notes, and privacy or consumer information.
          A country page does not mean Uber Tradies already has an established provider network there.
        </p>
        <div className="grid-cards mt-4">
          {COUNTRY_GUIDES.map((guide) => {
            const listed = counts.some((row) => {
              const market = MARKETS.find((item) => item.region === row.region);
              return market?.country === guide.name && row.n > 0;
            });
            return (
              <Link
                key={guide.slug}
                href={`/tradies?country=${encodeURIComponent(guide.name)}`}
                className="card p-5 no-underline"
              >
                <p className="text-sm font-semibold text-[var(--forest)]">
                  {guide.name} · {guide.currency}
                </p>
                <h3 className="text-xl mt-1">{guide.name}</h3>
                <p className="muted text-sm mt-2 leading-6">{guide.tradeCategories}</p>
                <p className="muted text-sm mt-2 leading-6">{guide.licensing}</p>
                <p className="muted text-sm mt-2 leading-6">{guide.privacy}</p>
                <p className="mt-3 text-sm font-medium">
                  {listed ? "Live listings are shown only when real providers are registered." : "No established provider network is listed for this country yet."}
                </p>
              </Link>
            );
          })}
        </div>
        <p className="sr-only">{LIVE_COUNTRIES.length} live countries</p>
      </section>
      <p className="muted mt-3 max-w-3xl leading-7">
        <T k="marketsLead" vars={{ entity: OPERATOR.legalName }} /> {launchSequenceCopy()}{" "}
        <T k="licensingCaveat" />
      </p>
      <div className="mt-6">
        <LaunchRoadmap />
      </div>
      {LAUNCH_SEQUENCE.map((phase) => {
        const live = isLivePhase(phase);
        const markets = MARKETS.filter((market) => market.phase === phase);
        return (
          <section key={phase} className="mt-10">
            <h2 className="text-3xl">{phaseLabel(phase)}</h2>
            <p className="muted mt-2 max-w-3xl leading-7">
              {live ? (
                <T k="marketOpenLead" vars={{ currencyCopy: quoteCurrencyCopy(phase) }} />
              ) : (
                <T k="marketHeldLead" />
              )}
              {phase === CURRENT_LAUNCH_PHASE ? <T k="latestOpenedPhase" /> : null}
            </p>
            {phase === "new_zealand" && live ? (
              <p className="notice mt-4 leading-7">
                <T k="nzLicensingNotice" />
              </p>
            ) : null}
            <div className="grid-cards mt-5">
              {markets.map((market) => (
                <Link
                  key={market.region}
                  href={`/tradies?region=${encodeURIComponent(market.region)}`}
                  className="card p-5 no-underline"
                >
                  <p className="text-sm font-semibold text-[var(--forest)]">
                    {market.country} · {market.currency}
                  </p>
                  <h3 className="text-2xl mt-1">{market.region}</h3>
                  <p className="muted text-sm mt-2 leading-6">{market.blurb}</p>
                  <p className="mt-4 text-sm font-medium">
                    {countFor(market.region)}{" "}
                    <T k={countFor(market.region) === 1 ? "listingWord" : "listingsWord"} /> · {phaseLabel(market.phase)}
                    {" · "}
                    <T k={live ? "liveWord" : "heldWord"} />
                  </p>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
