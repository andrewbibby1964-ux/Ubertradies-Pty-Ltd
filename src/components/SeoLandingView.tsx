import Link from "next/link";
import { TradeLabel } from "@/components/CatalogLabel";
import { JsonLd } from "@/components/JsonLd";
import { ShareUberTradies } from "@/components/ShareUberTradies";
import { T } from "@/components/T";
import { OPERATOR } from "@/lib/entity";
import type { MessageKey } from "@/lib/i18n/dictionaries";
import {
  SEO_REGION_LANDINGS,
  SEO_TRADE_LANDINGS,
  jobPostPath,
  seoRegionPath,
  seoTradePath,
  type SeoRegionLanding,
  type SeoTradeLanding,
} from "@/lib/seo-landings";
import { countryGuide } from "@/lib/country-guides";
import { LOCAL_LANDINGS, localLandingPath } from "@/lib/local-landings";

const TRADE_NAME_KEYS: Record<string, MessageKey> = {
  plumber: "seoPlumber",
  electrician: "seoElectrician",
  carpenter: "seoCarpenter",
  builder: "seoBuilder",
  landscaper: "seoLandscaper",
  painter: "seoPainter",
  roofer: "seoRoofer",
  cleaner: "seoCleaner",
  handyman: "seoHandyman",
  concreter: "seoConcreter",
  tiler: "seoTiler",
  "air-conditioning-solar": "seoAirConditioningSolar",
  gardener: "seoGardener",
  mechanic: "seoMechanic",
  labourer: "seoLabourer",
  professionals: "seoProfessionals",
  training: "seoTraining",
};

const REGION_NAME_KEYS: Record<string, MessageKey | null> = {
  sydney: null,
  "central-coast": null,
  newcastle: null,
  australia: "seoAustralia",
  "new-zealand": "seoNewZealand",
  "united-kingdom": "seoUnitedKingdom",
  "united-states": "seoUnitedStates",
  canada: "seoCanada",
  singapore: "seoSingapore",
  worldwide: "seoWorldwide",
};

function LandingName({ nameKey, fallback }: { nameKey: MessageKey | null; fallback: string }) {
  if (!nameKey) return <>{fallback}</>;
  return <T k={nameKey} />;
}

export function TradeLandingView({ landing, jsonLd }: { landing: SeoTradeLanding; jsonLd: unknown }) {
  const nameKey = TRADE_NAME_KEYS[landing.slug] ?? null;
  return (
    <div className="shell py-10 pb-24">
      <JsonLd data={jsonLd} />
      <p className="text-sm">
        <Link href="/trades">
          <T k="seoTradeGuides" />
        </Link>
      </p>
      <h1 className="text-4xl mt-3">
        <LandingName nameKey={nameKey} fallback={landing.name} />
      </h1>
      <p className="muted mt-3 max-w-3xl leading-7">{landing.summary}</p>
      <p className="muted mt-2 max-w-3xl leading-7">
        <T k="tradeLocationNote" />
      </p>
      {landing.catalogSlug ? (
        <p className="mt-2">
          <TradeLabel slug={landing.catalogSlug} fallback={landing.name} />
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={jobPostPath({ trade: landing.jobTrade })} className="btn btn-primary">
          <T k="postJob" />
        </Link>
        <Link href="/register?role=provider" className="btn btn-forest">
          <T k="seoRegisterWork" />
        </Link>
        <Link href={landing.browsePath} className="btn btn-ghost">
          <T k="browseListings" />
        </Link>
        <Link href="/find-a-tradie" className="btn btn-ghost">
          <T k="audienceFindTradie" />
        </Link>
      </div>
      <section className="card p-6 mt-8">
        <h2 className="text-2xl">
          <T k="seoHowTitle" />
        </h2>
        <p className="mt-3 leading-7">
          <T k="seoHowBody" />
        </p>
        <p className="muted mt-3 leading-7">
          <T k="tradeLocationNote" />
        </p>
        <p className="muted mt-3 leading-7">
          <T k="seoWorldwideNote" />
        </p>
        <p className="muted mt-3 leading-7">
          <T
            k="seoOperatorLine"
            vars={{
              entity: OPERATOR.legalName,
              abn: OPERATOR.abn,
              acn: OPERATOR.acn,
              phone: OPERATOR.phone,
              email: OPERATOR.emails.enquiries,
            }}
          />
        </p>
      </section>
      <section className="mt-8">
        <h2 className="text-2xl">
          <T k="seoRelatedTrades" />
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {SEO_TRADE_LANDINGS.filter((item) => item.slug !== landing.slug).map((item) => (
            <Link key={item.slug} href={seoTradePath(item.slug)} className="btn btn-ghost tap-target">
              <LandingName nameKey={TRADE_NAME_KEYS[item.slug] ?? null} fallback={item.name} />
            </Link>
          ))}
        </div>
      </section>
      <section className="mt-8">
        <h2 className="text-2xl">
          <T k="seoRegionGuides" />
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {SEO_REGION_LANDINGS.map((item) => (
            <Link key={item.slug} href={seoRegionPath(item.slug)} className="btn btn-ghost tap-target">
              <LandingName nameKey={REGION_NAME_KEYS[item.slug] ?? null} fallback={item.name} />
            </Link>
          ))}
        </div>
      </section>
      <div className="mt-8">
        <ShareUberTradies compact />
      </div>
    </div>
  );
}

export function RegionLandingView({ landing, jsonLd }: { landing: SeoRegionLanding; jsonLd: unknown }) {
  const nameKey = REGION_NAME_KEYS[landing.slug] ?? null;
  return (
    <div className="shell py-10 pb-24">
      <JsonLd data={jsonLd} />
      <p className="text-sm">
        <Link href="/regions">
          <T k="seoRegionGuides" />
        </Link>
      </p>
      <h1 className="text-4xl mt-3">
        <LandingName nameKey={nameKey} fallback={landing.name} />
      </h1>
      <p className="muted mt-3 max-w-3xl leading-7">{landing.summary}</p>
      <p className="muted mt-2 max-w-3xl leading-7">
        <T k="tradeLocationNote" />
      </p>
      {countryGuide(landing.slug) ? (
        <section className="card p-6 mt-6 grid gap-3">
          <p className="leading-7">{countryGuide(landing.slug)?.intro}</p>
          <h2 className="text-2xl">
            <T k="countryLicensing" />
          </h2>
          <p className="leading-7">{countryGuide(landing.slug)?.licensing}</p>
          <h2 className="text-2xl">
            <T k="countryCommonWork" />
          </h2>
          <p className="leading-7">{countryGuide(landing.slug)?.commonWork}</p>
          <h2 className="text-2xl">
            <T k="countryPosting" />
          </h2>
          <p className="leading-7">{countryGuide(landing.slug)?.posting}</p>
          <ul className="grid gap-2">
            {countryGuide(landing.slug)?.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} rel="noreferrer" target="_blank">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {landing.slug === "sydney" || landing.slug === "central-coast" || landing.slug === "newcastle" ? (
        <section className="mt-6">
          <h2 className="text-2xl">
            <T k="localFindProviders" />
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {LOCAL_LANDINGS.filter((item) => item.place === landing.slug).map((item) => (
              <Link key={`${item.trade}-${item.place}`} href={localLandingPath(item.trade, item.place)} className="btn btn-ghost tap-target">
                {item.title}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={jobPostPath({ region: landing.jobRegion })} className="btn btn-primary">
          <T k="postJob" />
        </Link>
        <Link href="/register?role=provider" className="btn btn-forest">
          <T k="seoRegisterWork" />
        </Link>
        <Link href={landing.browsePath} className="btn btn-ghost">
          <T k="browseListings" />
        </Link>
      </div>
      <section className="card p-6 mt-8">
        <h2 className="text-2xl">
          <T k="seoHowTitle" />
        </h2>
        <p className="mt-3 leading-7">
          <T k="seoHowBody" />
        </p>
        <p className="muted mt-3 leading-7">
          <T k="seoWorldwideNote" />
        </p>
        <p className="muted mt-3 leading-7">
          <T
            k="seoOperatorLine"
            vars={{
              entity: OPERATOR.legalName,
              abn: OPERATOR.abn,
              acn: OPERATOR.acn,
              phone: OPERATOR.phone,
              email: OPERATOR.emails.enquiries,
            }}
          />
        </p>
      </section>
      <section className="mt-8">
        <h2 className="text-2xl">
          <T k="seoTradeGuides" />
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {SEO_TRADE_LANDINGS.map((item) => (
            <Link key={item.slug} href={seoTradePath(item.slug)} className="btn btn-ghost tap-target">
              <LandingName nameKey={TRADE_NAME_KEYS[item.slug] ?? null} fallback={item.name} />
            </Link>
          ))}
        </div>
      </section>
      <section className="mt-8">
        <h2 className="text-2xl">
          <T k="seoRelatedRegions" />
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {SEO_REGION_LANDINGS.filter((item) => item.slug !== landing.slug).map((item) => (
            <Link key={item.slug} href={seoRegionPath(item.slug)} className="btn btn-ghost tap-target">
              <LandingName nameKey={REGION_NAME_KEYS[item.slug] ?? null} fallback={item.name} />
            </Link>
          ))}
        </div>
      </section>
      <div className="mt-8">
        <ShareUberTradies compact />
      </div>
    </div>
  );
}
