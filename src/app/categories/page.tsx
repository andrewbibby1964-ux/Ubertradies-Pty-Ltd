import Link from "next/link";
import { CATEGORY_GROUPS, TRADES, tradeName } from "@/lib/constants";
import { READINESS_PILLARS } from "@/lib/readiness";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Skills, professions, and business directory",
  description:
    "Browse every live Uber Tradies category, including trades, training, health, NDIS, engineering, professional services, finance, and other lawful businesses.",
  path: "/categories",
});

export default function CategoriesPage() {
  return (
    <div className="shell py-10">
      <h1 className="text-4xl">Skills, professions, and business directory</h1>
      <p className="muted mt-2 max-w-2xl leading-7">
        Browse every live marketplace category. Anyone offering lawful work can list a skill, trade, profession, or
        business, including nurses, doctors, engineers, insurance brokers, money brokers, lenders, NDIS providers,
        trainers, teachers, labourers, apprentices, and tradespeople. Government and institutional buyers can post
        tenders. Legal NDIS work can be listed for Australia. Live coverage is worldwide.
        Sample listings stay labelled. Listings are not medical, legal,
        insurance, credit, NDIS, or financial advice. A category is a discovery aid, not proof of permission to perform
        regulated work.
      </p>
      <section className="mt-8">
        <h2 className="text-2xl">Eight trade and profession pillars</h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          Start broad, then get specific. These pillars match the Readiness & Pathways hub and link into live marketplace
          browsing.
        </p>
        <div className="grid-cards mt-4">
          {READINESS_PILLARS.map((pillar) => (
            <article key={pillar.id} id={pillar.id} className="card p-6">
              <h3 className="text-2xl">{pillar.title}</h3>
              <p className="muted mt-2">{pillar.summary}</p>
              <p className="mt-3 text-sm">
                {pillar.trades.map((trade) => tradeName(trade)).join(", ")}
              </p>
              <Link href={`/tradies?trade=${pillar.trades[0]}`} className="btn btn-ghost mt-4 !py-1.5 !px-3 text-sm">
                Browse listings
              </Link>
            </article>
          ))}
        </div>
      </section>
      {CATEGORY_GROUPS.map((group) => (
        <section key={group.id} id={group.id} className="mt-8">
          <h2 className="text-2xl">{group.label}</h2>
          <div className="grid-cards mt-4">
            {TRADES.filter((trade) => trade.group === group.id).map((trade) => (
              <Link key={trade.slug} href={`/tradies?trade=${trade.slug}`} className="card p-6 no-underline">
                <h3 className="text-2xl">{trade.name}</h3>
                <p className="muted mt-2">{trade.blurb}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
