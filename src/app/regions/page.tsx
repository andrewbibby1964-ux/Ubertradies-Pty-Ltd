import Link from "next/link";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { ShareUberTradies } from "@/components/ShareUberTradies";
import { T } from "@/components/T";
import { SEO_REGION_LANDINGS, seoRegionPath } from "@/lib/seo-landings";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Region guides",
  description:
    "Public Uber Tradies guides for Sydney, Central Coast, Newcastle, Australia, New Zealand, the United Kingdom, the United States, Canada, Singapore, and worldwide work.",
  path: "/regions",
});

export default function RegionsIndexPage() {
  return (
    <div className="shell py-10">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Regions", path: "/regions" }]} />
      <h1 className="text-4xl">
        <T k="seoRegionsIndexTitle" />
      </h1>
      <p className="muted mt-2 max-w-3xl leading-7">
        <T k="seoRegionsIndexLead" />
      </p>
      <div className="grid-cards mt-8">
        {SEO_REGION_LANDINGS.map((landing) => (
          <Link key={landing.slug} href={seoRegionPath(landing.slug)} className="card p-6 no-underline">
            <h2 className="text-2xl">{landing.name}</h2>
            <p className="muted mt-2 leading-6">{landing.summary}</p>
            <p className="mt-4 text-sm font-semibold text-[var(--forest)]">
              <T k="seoOpenGuide" />
            </p>
          </Link>
        ))}
      </div>
      <div className="mt-8">
        <ShareUberTradies />
      </div>
    </div>
  );
}
