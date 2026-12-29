import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { ShareUberTradies } from "@/components/ShareUberTradies";
import { T } from "@/components/T";
import { LOCAL_LANDINGS, localLanding, localLandingMetadata, localLandingPath } from "@/lib/local-landings";
import { listTradies } from "@/lib/queries";
import { TradieCard } from "@/components/TradieCard";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCAL_LANDINGS.map((landing) => ({ slug: landing.trade, place: landing.place }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; place: string }> }) {
  const { slug, place } = await params;
  const landing = localLanding(slug, place);
  if (!landing) return {};
  return localLandingMetadata(landing);
}

export default async function LocalTradePlacePage({
  params,
}: {
  params: Promise<{ slug: string; place: string }>;
}) {
  const { slug, place } = await params;
  const landing = localLanding(slug, place);
  if (!landing) notFound();
  const tradies = await listTradies({ trade: landing.catalogSlug, region: landing.region });

  return (
    <div className="shell py-10 pb-24">
      <PublicJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Trades", path: "/trades" },
          { name: landing.title, path: localLandingPath(landing.trade, landing.place) },
        ]}
      />
      <p className="text-sm">
        <Link href={`/trades/${landing.trade}`}>{landing.tradeName}</Link>
        {" · "}
        <Link href={`/regions/${landing.place}`}>{landing.placeName}</Link>
      </p>
      <h1 className="text-4xl mt-3">{landing.title}</h1>
      <p className="muted mt-3 max-w-3xl leading-7">{landing.intro}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={`/jobs/new?trade=${landing.catalogSlug}&region=${encodeURIComponent(landing.region)}`} className="btn btn-primary">
          <T k="postJob" />
        </Link>
        <Link href={`/tradies?trade=${landing.catalogSlug}&region=${encodeURIComponent(landing.region)}`} className="btn btn-ghost">
          <T k="browseListings" />
        </Link>
      </div>
      <section className="card p-6 mt-8">
        <h2 className="text-2xl">
          <T k="countryLicensing" />
        </h2>
        <p className="mt-3 leading-7">{landing.licensing}</p>
        <p className="mt-3">
          <a href={landing.officialHref} rel="noreferrer" target="_blank">
            {landing.officialLabel}
          </a>
        </p>
      </section>
      <section className="card p-6 mt-6">
        <h2 className="text-2xl">
          <T k="countryCommonWork" />
        </h2>
        <p className="mt-3 leading-7">{landing.commonWork}</p>
      </section>
      <section className="card p-6 mt-6">
        <h2 className="text-2xl">
          <T k="countryPosting" />
        </h2>
        <p className="mt-3 leading-7">{landing.postJob}</p>
      </section>
      <section className="mt-8">
        <h2 className="text-2xl">
          <T k="localFindProviders" />
        </h2>
        {tradies.length === 0 ? (
          <p className="muted mt-3 leading-7">
            <T k="localNoListings" />
          </p>
        ) : (
          <div className="grid-cards mt-4">
            {tradies.map((tradie) => (
              <TradieCard key={tradie.id} tradie={tradie} />
            ))}
          </div>
        )}
      </section>
      <div className="mt-8">
        <ShareUberTradies compact />
      </div>
    </div>
  );
}
