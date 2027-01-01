import Link from "next/link";
import { FourStepRoute } from "@/components/FourStepRoute";
import { HomeAudienceGuides } from "@/components/HomeAudienceGuides";
import { HomeCategoryCards } from "@/components/HomeCategoryCards";
import { HomeCheckProvider } from "@/components/HomeCheckProvider";
import { HomeEmptyListings } from "@/components/HomeEmptyListings";
import { HomeFreeListings } from "@/components/HomeFreeListings";
import { HomeHeroCopy } from "@/components/HomeHeroCopy";
import { HomeLiveActivity } from "@/components/HomeLiveActivity";
import { HomeTradeTiles } from "@/components/HomeTradeTiles";
import { ReviewShowcase } from "@/components/ReviewShowcase";
import { HomeRollingSlideshow } from "@/components/HomePhotos";
import { RecentWorkStrip } from "@/components/RecentWorkStrip";
import { JsonLd } from "@/components/JsonLd";
import { LaunchRoadmap } from "@/components/LaunchRoadmap";
import { PrelaunchBanner } from "@/components/PrelaunchBanner";
import { CustomerInformationForm } from "@/components/CustomerInformationForm";
import { RecommendationsBoard } from "@/components/RecommendationsBoard";
import { StartingPoints } from "@/components/StartingPoints";
import { UponHighlight } from "@/components/UponHighlight";
import { TradieHomePricing } from "@/components/TradieHomePricing";
import { FamilyCopy, GroupLabel, TradeLabel } from "@/components/CatalogLabel";
import { T } from "@/components/T";
import { TradieCard } from "@/components/TradieCard";
import {
  AU_LAUNCH_REGIONS,
  AUSTRALIAN_REGIONS,
  AUSTRALIAN_STATES,
  CATEGORY_GROUPS,
  LIVE_REGIONS,
  CANADA_REGIONS,
  NDIS_SLUGS,
  NEW_ZEALAND_REGIONS,
  TRADE_SLUGS,
  TRADES,
  TRAINING_SLUGS,
  UNITED_KINGDOM_REGIONS,
  UNITED_STATES_REGIONS,
  WIDER_AUSTRALIA_REGIONS,
  WIDER_PROVIDER_SLUGS,
  WORLD_REGIONS,
  marketsForPhase,
} from "@/lib/constants";
import { READINESS_PILLARS } from "@/lib/readiness";
import { listTradies } from "@/lib/queries";
import { listRecentApprovedWorkPairs } from "@/lib/work-photo-store";
import { loadLiveActivityFeed } from "@/lib/live-activity";
import { customerCanWriteReview, loadShowcase, MIN_HOMEPAGE_REVIEWS, showcaseVisible } from "@/lib/review-showcase";
import { localeFromPageSearch } from "@/lib/page-locale";
import { HOME_DESCRIPTION, HOME_TITLE, homepageJsonLd, pageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/auth";
import { canViewTradiePricing } from "@/lib/tradie-access";
import type { TradieCard as TradieCardData } from "@/lib/types";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  return pageMetadata({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    path: "/",
    absoluteTitle: true,
    locale: await localeFromPageSearch(searchParams),
  });
}

export default async function HomePage() {
  const worldwideRegions = [
    ...UNITED_KINGDOM_REGIONS,
    ...CANADA_REGIONS,
    ...UNITED_STATES_REGIONS,
    ...WORLD_REGIONS,
  ];
  const user = await getCurrentUser();
  const tradieViewer = canViewTradiePricing(user);
  const [nswTradies, trainers, ndisProviders, widerProviders, interstate, newZealand, worldwide, recentWork, liveActivity, showcase] =
    await Promise.all([
      listTradies({ regions: [...AU_LAUNCH_REGIONS], trades: [...TRADE_SLUGS] }),
      listTradies({ regions: [...LIVE_REGIONS], trades: [...TRAINING_SLUGS] }),
      listTradies({ regions: [...AUSTRALIAN_REGIONS], trades: [...NDIS_SLUGS] }),
      listTradies({ regions: [...LIVE_REGIONS], trades: [...WIDER_PROVIDER_SLUGS] }),
      listTradies({ regions: [...WIDER_AUSTRALIA_REGIONS] }),
      listTradies({ regions: [...NEW_ZEALAND_REGIONS] }),
      listTradies({ regions: worldwideRegions }),
      listRecentApprovedWorkPairs(8).catch(() => []),
      loadLiveActivityFeed(5).catch(() => ({ businesses: [], openJobs: [], completedJobs: [], reviews: [] })),
      loadShowcase(undefined, 8).catch(() => ({ reviews: [], reviewCount: 0, ratingAvg: 0 })),
    ]);
  const canWriteReview = user?.role === "customer" ? await customerCanWriteReview(user.id).catch(() => false) : false;
  const featuredNsw = nswTradies.slice(0, 6);
  const featuredInterstate = representativeInterstate(interstate);
  const featuredNewZealand = representativeNewZealand(newZealand);
  const featuredWorldwide = representativeWorldwide(worldwide);
  const shownAfterInterstate = new Set(
    [...featuredNsw, ...featuredInterstate, ...featuredNewZealand, ...featuredWorldwide].map((tradie) => tradie.id),
  );
  const featuredTrainers = trainers.filter((tradie) => !shownAfterInterstate.has(tradie.id)).slice(0, 6);
  const shownAfterTrainers = new Set([...shownAfterInterstate, ...featuredTrainers.map((tradie) => tradie.id)]);
  const featuredNdis = ndisProviders.filter((tradie) => !shownAfterTrainers.has(tradie.id)).slice(0, 6);
  const shownAfterNdis = new Set([...shownAfterTrainers, ...featuredNdis.map((tradie) => tradie.id)]);
  const featuredWider = widerProviders.filter((tradie) => !shownAfterNdis.has(tradie.id)).slice(0, 8);

  return (
    <div>
      <JsonLd data={homepageJsonLd()} />
      <section className="shell home-wide pt-4 pb-6 sm:pt-6">
        <HomeHeroCopy showTradieEntry={tradieViewer} />
      </section>
      <section className="shell py-4">
        <p className="notice leading-7">
          <T k="homeCostNote" />{" "}
          <Link href="/how-it-works" className="font-semibold tap-target">
            <T k="navHowItWorks" />
          </Link>
          {" · "}
          <Link href="/pricing" className="font-semibold tap-target">
            <T k="navPricing" />
          </Link>
        </p>
      </section>
      <RecentWorkStrip pairs={recentWork} />
      <HomeLiveActivity feed={liveActivity} />
      <HomeTradeTiles />
      {showcaseVisible(showcase.reviewCount, MIN_HOMEPAGE_REVIEWS) ? (
        <ReviewShowcase
          reviews={showcase.reviews}
          reviewCount={showcase.reviewCount}
          ratingAvg={showcase.ratingAvg}
          canWrite={canWriteReview}
          writeHref="/dashboard"
        />
      ) : null}
      <HomeCheckProvider />
      <PrelaunchBanner showTradieCopy={tradieViewer} />
      <HomeFreeListings role={user?.role} />
      {tradieViewer ? <TradieHomePricing /> : null}
      <HomeCategoryCards />

      <section className="shell py-6">
        <FourStepRoute />
      </section>

      <section className="shell py-6">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">
              <T k="browseByCategory" />
            </h2>
            <p className="muted mt-1">
              <T k="browseByCategoryLead" />
            </p>
          </div>
          <Link href="/categories" className="btn btn-ghost">
            <T k="fullDirectory" />
          </Link>
        </div>
        <div className="grid-cards">
          {CATEGORY_GROUPS.map((group) => (
            <Link key={group.id} href={`/categories#${group.id}`} className="card p-5 no-underline">
              <h3 className="text-xl">
                <GroupLabel id={group.id} fallback={group.label} />
              </h3>
              <p className="muted text-sm mt-2">
                {TRADES.filter((trade) => trade.group === group.id)
                  .slice(0, 4)
                  .map((trade, index) => (
                    <span key={trade.slug}>
                      {index > 0 ? ", " : ""}
                      <TradeLabel slug={trade.slug} fallback={trade.name} />
                    </span>
                  ))}
                {TRADES.filter((trade) => trade.group === group.id).length > 4 ? <T k="andMore" /> : ""}
              </p>
            </Link>
          ))}
        </div>
        <div className="grid-cards mt-4">
          {READINESS_PILLARS.map((pillar) => (
            <Link key={pillar.id} href={`/categories#${pillar.id}`} className="card p-5 no-underline">
              <h3 className="text-xl">
                <FamilyCopy id={pillar.id} field="title" fallback={pillar.title} />
              </h3>
              <p className="muted text-sm mt-2">
                <FamilyCopy id={pillar.id} field="summary" fallback={pillar.summary} />
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">
              <T k="nswTradies" />
            </h2>
            <p className="muted mt-1">
              <T k="nswTradiesLead" />
            </p>
          </div>
          <Link href="/tradies?state=NSW" className="btn btn-ghost">
            <T k="seeNswTradies" />
          </Link>
        </div>
        {featuredNsw.length === 0 ? (
          <HomeEmptyListings />
        ) : (
          <div className="grid-cards">
            {featuredNsw.map((tradie) => (
              <TradieCard key={tradie.id} tradie={tradie} />
            ))}
          </div>
        )}
      </section>

      <section className="shell py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">
              <T k="interstateCoverage" />
            </h2>
            <p className="muted mt-1">
              <T k="interstateLead" />
            </p>
          </div>
          <Link href="/tradies?region=Melbourne" className="btn btn-ghost">
            <T k="seeMelbourne" />
          </Link>
        </div>
        {featuredInterstate.length === 0 ? (
          <HomeEmptyListings />
        ) : (
          <div className="grid-cards">
            {featuredInterstate.map((tradie) => (
              <TradieCard key={tradie.id} tradie={tradie} />
            ))}
          </div>
        )}
      </section>

      <HomeRollingSlideshow />

      <section className="shell py-6">
        <h2 className="text-3xl">
          <T k="liveTradingTitle" />
        </h2>
        <p className="muted mt-1 mb-5">
          <T k="liveTradingBody" />
        </p>
        <LaunchRoadmap />
      </section>

      <section className="shell py-6">
        <div className="card p-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr] items-center">
          <div>
            <p className="text-sm font-semibold text-[var(--forest)]">
              <T k="readinessChecklist" />
            </p>
            <h2 className="text-3xl mt-1">
              <T k="workLocalCapabilityGlobal" />
            </h2>
            <p className="muted mt-2 leading-7">
              <T k="readinessHomeBody" />
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link href="/readiness" className="btn btn-primary">
              <T k="openReadiness" />
            </Link>
            <Link href="/pathways" className="btn btn-ghost">
              <T k="officialSources" />
            </Link>
          </div>
        </div>
      </section>

      <section className="shell py-6">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">
              <T k="australiaWideMarkets" />
            </h2>
            <p className="muted mt-1">
              <T k="australiaWideLead" />
            </p>
          </div>
          <Link href="/markets" className="btn btn-ghost">
            <T k="allMarkets" />
          </Link>
        </div>
        <div className="grid-cards">
          {AUSTRALIAN_STATES.map((state) => (
            <Link
              key={state.code}
              href={`/tradies?state=${encodeURIComponent(state.code)}`}
              className="card p-5 no-underline"
            >
              <p className="text-sm font-semibold text-[var(--forest)]">{state.code} · AUD</p>
              <h3 className="text-xl mt-1">{state.name}</h3>
              <p className="muted text-sm mt-2">
                <T k="liveAustralianMarket" />
              </p>
            </Link>
          ))}
        </div>
      </section>

      <HomeAudienceGuides />
      <UponHighlight />
      <section className="shell py-6">
        <StartingPoints />
        <CustomerInformationForm />
      </section>

      <section className="shell py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">
              <T k="nzCoverage" />
            </h2>
            <p className="muted mt-1">
              <T k="nzCoverageLead" />
            </p>
          </div>
          <Link href="/tradies?country=New%20Zealand" className="btn btn-ghost">
            <T k="seeNewZealand" />
          </Link>
        </div>
        {featuredNewZealand.length === 0 ? (
          <HomeEmptyListings />
        ) : (
          <div className="grid-cards">
            {featuredNewZealand.map((tradie) => (
              <TradieCard key={tradie.id} tradie={tradie} />
            ))}
          </div>
        )}
      </section>

      <section className="shell py-6">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">
              <T k="nzMarkets" />
            </h2>
            <p className="muted mt-1">
              <T k="nzMarketsLead" />
            </p>
          </div>
          <Link href="/markets" className="btn btn-ghost">
            <T k="allMarkets" />
          </Link>
        </div>
        <div className="grid-cards">
          {marketsForPhase("new_zealand").map((market) => (
            <Link
              key={market.region}
              href={`/tradies?region=${encodeURIComponent(market.region)}`}
              className="card p-5 no-underline"
            >
              <p className="text-sm font-semibold text-[var(--forest)]">NZ · NZD</p>
              <h3 className="text-xl mt-1">{market.region}</h3>
              <p className="muted text-sm mt-2">{market.blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">
              <T k="worldwideCoverage" />
            </h2>
            <p className="muted mt-1">
              <T k="worldwideLead" />
            </p>
          </div>
          <Link href="/tradies?region=London" className="btn btn-ghost">
            <T k="seeLondon" />
          </Link>
        </div>
        {featuredWorldwide.length === 0 ? (
          <HomeEmptyListings />
        ) : (
          <div className="grid-cards">
            {featuredWorldwide.map((tradie) => (
              <TradieCard key={tradie.id} tradie={tradie} />
            ))}
          </div>
        )}
      </section>

      <section className="shell py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">
              <T k="trainersEducators" />
            </h2>
            <p className="muted mt-1">
              <T k="trainersLead" />
            </p>
          </div>
          <Link href="/tradies?trade=english-teaching" className="btn btn-ghost">
            <T k="seeEnglishTeachers" />
          </Link>
        </div>
        {featuredTrainers.length === 0 ? (
          <HomeEmptyListings />
        ) : (
          <div className="grid-cards">
            {featuredTrainers.map((tradie) => (
              <TradieCard key={tradie.id} tradie={tradie} />
            ))}
          </div>
        )}
      </section>

      <section className="shell py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">
              <T k="ndisTitle" />
            </h2>
            <p className="muted mt-1">
              <T k="ndisLead" />
            </p>
          </div>
          <Link href="/tradies?trade=ndis-support" className="btn btn-ghost">
            <T k="seeNdis" />
          </Link>
        </div>
        {featuredNdis.length === 0 ? (
          <HomeEmptyListings />
        ) : (
          <div className="grid-cards">
            {featuredNdis.map((tradie) => (
              <TradieCard key={tradie.id} tradie={tradie} />
            ))}
          </div>
        )}
      </section>

      <section className="shell py-8">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-3xl">
              <T k="widerProfessions" />
            </h2>
            <p className="muted mt-1">
              <T k="widerLead" />
            </p>
          </div>
          <Link href="/tradies?trade=nursing" className="btn btn-ghost">
            <T k="seeNurses" />
          </Link>
        </div>
        {featuredWider.length === 0 ? (
          <HomeEmptyListings />
        ) : (
          <div className="grid-cards">
            {featuredWider.map((tradie) => (
              <TradieCard key={tradie.id} tradie={tradie} />
            ))}
          </div>
        )}
      </section>
      <RecommendationsBoard compact />
    </div>
  );
}

function representativeInterstate(tradies: TradieCardData[]) {
  const preferred = ["Melbourne", "Brisbane", "Perth", "Adelaide", "Hobart", "Canberra", "Darwin", "Gold Coast"];
  const picked: typeof tradies = [];
  const seen = new Set<string>();
  for (const region of preferred) {
    const match = tradies.find((tradie) => tradie.regions.includes(region) && !seen.has(tradie.id));
    if (match) {
      picked.push(match);
      seen.add(match.id);
    }
  }
  return picked;
}

function representativeWorldwide(tradies: TradieCardData[]) {
  const preferred = [
    "London",
    "Manchester",
    "Birmingham",
    "Toronto",
    "Vancouver",
    "New York",
    "Los Angeles",
    "Singapore",
    "Dubai",
    "Hong Kong",
  ];
  const picked: typeof tradies = [];
  const seen = new Set<string>();
  for (const region of preferred) {
    const match = tradies.find((tradie) => tradie.regions.includes(region) && !seen.has(tradie.id));
    if (match) {
      picked.push(match);
      seen.add(match.id);
    }
  }
  return picked.slice(0, 8);
}

function representativeNewZealand(tradies: TradieCardData[]) {
  const preferred = ["Auckland", "Wellington", "Christchurch", "Hamilton", "Tauranga", "Queenstown", "Dunedin"];
  const picked: typeof tradies = [];
  const seen = new Set<string>();
  for (const region of preferred) {
    const match = tradies.find((tradie) => tradie.regions.includes(region) && !seen.has(tradie.id));
    if (match) {
      picked.push(match);
      seen.add(match.id);
    }
  }
  return picked;
}
