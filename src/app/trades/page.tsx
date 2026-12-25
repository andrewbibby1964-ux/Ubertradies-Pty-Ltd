import Link from "next/link";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { ShareUberTradies } from "@/components/ShareUberTradies";
import { SpecialtyDirectory } from "@/components/SpecialtyDirectory";
import { T } from "@/components/T";
import { SEO_TRADE_LANDINGS, seoTradePath } from "@/lib/seo-landings";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Trade and profession guides",
  description:
    "Search the A–Z Uber Tradies specialty directory across trades, medical and health, disability and support schemes, professions, training, and labour, then open public guides for core trades, professionals, and training.",
  path: "/trades",
});

export default function TradesIndexPage() {
  return (
    <div className="shell py-10">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Trades", path: "/trades" }]} />
      <h1 className="text-4xl">
        <T k="seoTradesIndexTitle" />
      </h1>
      <p className="muted mt-2 max-w-3xl leading-7">
        <T k="seoTradesIndexLead" />
      </p>
      <SpecialtyDirectory />
      <section className="mt-10">
        <h2 className="text-2xl">
          <T k="seoTradeGuides" />
        </h2>
        <div className="grid-cards mt-8">
          {SEO_TRADE_LANDINGS.map((landing) => (
            <Link key={landing.slug} href={seoTradePath(landing.slug)} className="card p-6 no-underline">
              <h2 className="text-2xl">{landing.name}</h2>
              <p className="muted mt-2 leading-6">{landing.summary}</p>
              <p className="mt-4 text-sm font-semibold text-[var(--forest)]">
                <T k="seoOpenGuide" />
              </p>
            </Link>
          ))}
        </div>
      </section>
      <div className="mt-8">
        <ShareUberTradies />
      </div>
    </div>
  );
}
