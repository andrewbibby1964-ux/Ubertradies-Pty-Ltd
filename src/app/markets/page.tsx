import Link from "next/link";
import { LaunchRoadmap } from "@/components/LaunchRoadmap";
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
import { LICENSING_CAVEAT, OPERATOR, WORLDWIDE_LISTING_MODELS_NOTICE } from "@/lib/entity";
import { tradieCountsByRegion } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Markets",
  description:
    "See live Uber Tradies markets for local work in every city and region, plus international and cross-border jobs worldwide, including Australia, New Zealand, and every other country. Quotes use the job currency.",
  path: "/markets",
});

export default async function MarketsPage() {
  const counts = await tradieCountsByRegion();
  const countFor = (region: string) => counts.find((row) => row.region === region)?.n ?? 0;

  return (
    <div className="shell py-10">
      <p className="badge badge-ok">
        <T k="marketsLiveBadge" />
      </p>
      <h1 className="text-4xl mt-4">
        <T k="marketsTitle" />
      </h1>
      <p className="muted mt-3 max-w-3xl leading-7">
        Uber Tradies is operated by {OPERATOR.legalName}. Local and international live trading is open, including local
        work in every city and region across Australia, New Zealand, and every other country, plus Remote, Cross-Border,
        and International. Sample listings stay labelled.
        Job settlements stay off-platform. {launchSequenceCopy()} Quotes use the job currency.{" "}
        {WORLDWIDE_LISTING_MODELS_NOTICE} {LICENSING_CAVEAT}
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
              {live
                ? `Open for live job requests, quotes, and bookings. ${quoteCurrencyCopy(phase)}`
                : "Held until this launch phase opens. Listings stay labelled samples and are not live trading."}
              {phase === CURRENT_LAUNCH_PHASE ? " This is the latest opened phase." : ""}
            </p>
            {phase === "new_zealand" && live ? (
              <p className="notice mt-4 leading-7">
                New Zealand licensing stays with the responsible authority. Check Licensed Building Practitioners, the
                Electrical Workers Registration Board, the Plumbers, Gasfitters and Drainlayers Board, and WorkSafe New
                Zealand yourself. Uber Tradies does not verify those registers automatically.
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
                    {countFor(market.region)} {countFor(market.region) === 1 ? "listing" : "listings"} ·{" "}
                    {phaseLabel(market.phase)}
                    {live ? " · live" : " · held"}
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
