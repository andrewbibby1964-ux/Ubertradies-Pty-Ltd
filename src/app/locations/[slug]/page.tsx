import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { T } from "@/components/T";
import {
  BENCHMARK_DISCLAIMER,
  BENCHMARK_SOURCES,
  CITY_RATE_ROWS,
  RATE_INDEX_TRADES,
} from "@/lib/benchmarks";
import { MONTHLY_LEAD_PACKS, ADVERTISING_PLAN } from "@/lib/credits";
import { OPERATOR } from "@/lib/entity";
import { NSW_LOCATION_SLUGS, nswLocationBySlug } from "@/lib/founding";
import { foundingEn } from "@/lib/i18n/founding-en";
import { locationPageJsonLd, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return NSW_LOCATION_SLUGS.map((slug) => ({ slug }));
}

function locationCopy(slug: string) {
  switch (slug) {
    case "sydney":
      return {
        title: foundingEn.locationsSydneyTitle,
        overview: foundingEn.locationsSydneyOverview,
        ratesNote: foundingEn.locationsSydneyRatesNote,
      };
    case "central-coast":
      return {
        title: foundingEn.locationsCentralCoastTitle,
        overview: foundingEn.locationsCentralCoastOverview,
        ratesNote: foundingEn.locationsNearestCityNote,
      };
    case "newcastle":
      return {
        title: foundingEn.locationsNewcastleTitle,
        overview: foundingEn.locationsNewcastleOverview,
        ratesNote: foundingEn.locationsNearestCityNote,
      };
    default:
      return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const location = nswLocationBySlug(slug);
  const copy = locationCopy(slug);
  if (!location || !copy) {
    return pageMetadata({
      title: "Location not found",
      description: "That Uber Tradies location page is not available.",
      path: `/locations/${slug}`,
      index: false,
    });
  }
  return pageMetadata({
    title: copy.title,
    description: copy.overview,
    path: location.path,
  });
}

export default async function LocationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const location = nswLocationBySlug(slug);
  const copy = locationCopy(slug);
  if (!location || !copy) notFound();

  return (
    <div className="shell py-10">
      <JsonLd data={locationPageJsonLd(location)} />
      <p className="badge badge-ok">
        <T k="foundingMemberBadge" />
      </p>
      <h1 className="text-4xl mt-4">
        <T
          k={
            location.slug === "sydney"
              ? "locationsSydneyTitle"
              : location.slug === "central-coast"
                ? "locationsCentralCoastTitle"
                : "locationsNewcastleTitle"
          }
        />
      </h1>
      <p className="muted mt-3 max-w-3xl leading-7">
        <T
          k={
            location.slug === "sydney"
              ? "locationsSydneyOverview"
              : location.slug === "central-coast"
                ? "locationsCentralCoastOverview"
                : "locationsNewcastleOverview"
          }
        />
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={location.registerHref} className="btn btn-primary">
          <T k="locationsClaimCta" />
        </Link>
        <Link href={location.postJobHref} className="btn btn-forest">
          <T k="locationsPostJobCta" vars={{ region: location.name }} />
        </Link>
        <Link href="/benchmarks" className="btn btn-ghost">
          <T k="navBenchmarks" />
        </Link>
      </div>

      <section className="mt-10">
        <h2 className="text-3xl">
          <T k="locationsRatesTitle" />
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          <T k="locationsRatesLead" />
        </p>
        <p className="notice mt-4 max-w-3xl leading-7">
          <T k={location.slug === "sydney" ? "locationsSydneyRatesNote" : "locationsNearestCityNote"} />
        </p>
        <p className="muted mt-3 leading-7">{BENCHMARK_DISCLAIMER}</p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="py-2 pr-4">Trade</th>
                <th className="py-2 pr-4">
                  <T k="locationsHourlyNational" />
                </th>
                <th className="py-2 pr-4">Typical</th>
                <th className="py-2">
                  <T k="locationsSydneyCityRate" />
                </th>
              </tr>
            </thead>
            <tbody>
              {RATE_INDEX_TRADES.map((trade) => {
                const city = CITY_RATE_ROWS.find((row) => row.tradeId === trade.id);
                return (
                  <tr key={trade.id} className="border-t border-[var(--line)]">
                    <td className="py-2 pr-4">{trade.name}</td>
                    <td className="py-2 pr-4">{trade.hourly}</td>
                    <td className="py-2 pr-4">{trade.typicalHourly ?? "—"}</td>
                    <td className="py-2">{city?.rates.Sydney ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <ul className="muted mt-4 text-sm leading-6 grid gap-1">
          <li>{BENCHMARK_SOURCES.webBlend}</li>
          <li>{BENCHMARK_SOURCES.tradieScaler}</li>
          <li>{BENCHMARK_SOURCES.clickSmith}</li>
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-3xl">
          <T k="locationsYearlyPacksTitle" />
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          <T k="locationsYearlyPacksLead" />
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {MONTHLY_LEAD_PACKS.map((pack) => (
            <article key={pack.id} className="card p-4">
              <p className="font-semibold">{pack.name.replace("monthly", "yearly")}</p>
              <p className="mt-1">
                A${pack.amountExGst} + GST / year · {pack.credits} lead credits
              </p>
            </article>
          ))}
          <article className="card p-4">
            <p className="font-semibold">{ADVERTISING_PLAN.name}</p>
            <p className="mt-1">A$1,200 + GST / year</p>
          </article>
        </div>
      </section>

      <p className="muted mt-8 leading-7">
        {OPERATOR.legalName} · ABN {OPERATOR.abn} · ACN {OPERATOR.acn} · Administration {OPERATOR.phone}
      </p>
    </div>
  );
}
