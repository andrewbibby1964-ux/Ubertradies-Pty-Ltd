import type { ReactNode } from "react";
import Link from "next/link";
import { TradeLabel } from "@/components/CatalogLabel";
import { T } from "@/components/T";

const LAUNCH_AREAS = [
  { name: "Sydney", href: "/regions/sydney" },
  { name: "Newcastle", href: "/regions/newcastle" },
  { name: "Central Coast", href: "/regions/central-coast" },
] as const;

const LAUNCH_TRADES = [
  { slug: "plumbing", name: "Plumbing" },
  { slug: "electrical", name: "Electrical" },
  { slug: "carpentry", name: "Carpentry" },
  { slug: "building", name: "Building & Construction" },
  { slug: "painting", name: "Painting" },
  { slug: "landscaping-pools", name: "Landscaping & Pools" },
] as const;

/** The launch area comes first. Other regions appear on the homepage once they have real listings. */
export function HomeLaunchAreas({ children }: { children: ReactNode }) {
  return (
    <section className="shell py-8" aria-labelledby="home-launch-heading">
      <h2 id="home-launch-heading" className="text-3xl">
        <T k="homeLaunchTitle" />
      </h2>
      <p className="muted mt-2 leading-7 max-w-3xl">
        <T k="homeLaunchLead" />
      </p>
      <div className="flex flex-wrap gap-2 mt-4">
        {LAUNCH_AREAS.map((area) => (
          <Link key={area.href} href={area.href} className="btn btn-primary tap-target">
            {area.name}
          </Link>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 mt-3 mb-5">
        {LAUNCH_TRADES.map((trade) => (
          <Link key={trade.slug} href={`/tradies?state=NSW&trade=${trade.slug}`} className="sector-pill no-underline tap-target">
            <TradeLabel slug={trade.slug} fallback={trade.name} />
          </Link>
        ))}
      </div>
      {children}
      <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
        <Link href="/categories" className="font-semibold tap-target">
          <T k="fullDirectory" />
        </Link>
        <Link href="/markets" className="font-semibold tap-target">
          <T k="allMarkets" />
        </Link>
      </p>
    </section>
  );
}
