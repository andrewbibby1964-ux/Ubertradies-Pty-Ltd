import Link from "next/link";
import { FamilyCopy, GroupLabel, TradeBlurb, TradeLabel } from "@/components/CatalogLabel";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { DisabilitySchemesNotice } from "@/components/DisabilitySchemesNotice";
import { SpecialtyDirectory } from "@/components/SpecialtyDirectory";
import { T } from "@/components/T";
import { ShareUberTradies } from "@/components/ShareUberTradies";
import { CATEGORY_GROUPS, TRADES, tradeName } from "@/lib/constants";
import { credentialsForTrades } from "@/lib/credentials";
import { legalRequirementFor } from "@/lib/legal-requirements";
import { OCCUPATION_FAMILIES } from "@/lib/roadmap";
import { pageMetadata } from "@/lib/seo";
import { SEO_REGION_LANDINGS, SEO_TRADE_LANDINGS, catalogSlugToSeoTrade, seoRegionPath, seoTradePath } from "@/lib/seo-landings";
import { CATEGORY_PAGES, categoryPagePath } from "@/lib/category-pages";

export const metadata = pageMetadata({
  title: "Skills, professions, and business directory",
  description:
    "Browse every live Uber Tradies occupation family and category, including trades, labour, medical and health, disability and support schemes, professions, training, engineering, technology, and hospitality.",
  path: "/categories",
});

export default function CategoriesPage() {
  return (
    <div className="shell py-10">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Categories", path: "/categories" }]} />
      <h1 className="text-4xl">
        <T k="categoriesTitle" />
      </h1>
      <p className="muted mt-2 max-w-3xl leading-7">
        <T k="categoriesLead" />
      </p>
      <p className="notice mt-4 leading-7">
        <T k="platformLimits" />
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {CATEGORY_PAGES.map((page) => (
          <Link key={page.slug} href={categoryPagePath(page.slug)} className="btn btn-ghost tap-target">
            <T k={page.titleKey} />
          </Link>
        ))}
      </div>
      <DisabilitySchemesNotice />
      <SpecialtyDirectory />
      <section className="mt-8">
        <h2 className="text-2xl">
          <T k="seoTradeGuides" />
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {SEO_TRADE_LANDINGS.map((landing) => (
            <Link key={landing.slug} href={seoTradePath(landing.slug)} className="btn btn-ghost tap-target">
              {landing.name}
            </Link>
          ))}
        </div>
      </section>
      <section className="mt-8">
        <h2 className="text-2xl">
          <T k="seoRegionGuides" />
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {SEO_REGION_LANDINGS.map((landing) => (
            <Link key={landing.slug} href={seoRegionPath(landing.slug)} className="btn btn-ghost tap-target">
              {landing.name}
            </Link>
          ))}
        </div>
      </section>
      <section className="mt-8">
        <h2 className="text-2xl">
          <T k="occupationFamilies" />
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          <T k="occupationFamiliesLead" />
        </p>
        <div className="grid-cards mt-4">
          {OCCUPATION_FAMILIES.map((family) => (
            <article key={family.id} id={family.id} className="card p-6">
              <h3 className="text-2xl">
                <FamilyCopy id={family.id} field="title" fallback={family.title} />
              </h3>
              <p className="mt-2">
                <FamilyCopy id={family.id} field="examples" fallback={family.examples} />
              </p>
              <p className="muted mt-2 leading-6">
                <FamilyCopy id={family.id} field="checks" fallback={family.checks} />
              </p>
              <p className="mt-3 text-sm">
                {family.trades.map((trade, index) => (
                  <span key={trade}>
                    {index > 0 ? ", " : ""}
                    <TradeLabel slug={trade} fallback={tradeName(trade)} />
                  </span>
                ))}
              </p>
              <p className="muted mt-3 text-sm leading-6">
                <T k="categoryCredentialNote" />
              </p>
              <Link href={`/tradies?trade=${family.trades[0]}`} className="btn btn-ghost mt-4 !py-1.5 !px-3 text-sm">
                <T k="browseListings" />
              </Link>
            </article>
          ))}
        </div>
      </section>
      {CATEGORY_GROUPS.map((group) => (
        <section key={group.id} id={group.id} className="mt-8">
          <h2 className="text-2xl">
            <GroupLabel id={group.id} fallback={group.label} />
          </h2>
          <div className="grid-cards mt-4">
            {TRADES.filter((trade) => trade.group === group.id).map((trade) => {
              const guide = catalogSlugToSeoTrade(trade.slug);
              return (
              <article key={trade.slug} className="card p-6">
              <Link href={`/tradies?trade=${trade.slug}`} className="no-underline">
                <h3 className="text-2xl">
                  <TradeLabel slug={trade.slug} fallback={trade.name} />
                </h3>
                <p className="muted mt-2">
                  <TradeBlurb slug={trade.slug} fallback={trade.blurb} />
                </p>
                <ul className="mt-3 text-sm grid gap-1">
                  {credentialsForTrades([trade.slug]).map((item) => (
                    <li key={`${trade.slug}-${item.field}-${item.label}`}>
                      {item.label}
                      {item.required ? "" : <> <T k="ifApplies" /></>}
                    </li>
                  ))}
                </ul>
                {legalRequirementFor(trade.slug) ? (
                  <p className="muted mt-3 text-sm leading-6">{legalRequirementFor(trade.slug)?.summary}</p>
                ) : null}
              </Link>
              {guide ? (
                <Link href={seoTradePath(guide.slug)} className="btn btn-ghost mt-4 !py-1.5 !px-3 text-sm">
                  <T k="seoOpenGuide" />
                </Link>
              ) : null}
              </article>
              );
            })}
          </div>
        </section>
      ))}
      <p className="notice mt-8 leading-7">
        <T k="jurisdictionCaveat" />
      </p>
      <div className="mt-8">
        <ShareUberTradies />
      </div>
    </div>
  );
}
