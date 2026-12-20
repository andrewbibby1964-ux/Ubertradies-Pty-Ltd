import Link from "next/link";
import { CATEGORY_GROUPS, TRADES } from "@/lib/constants";

export default function CategoriesPage() {
  return (
    <div className="shell py-10">
      <h1 className="text-4xl">Skills, professions, and business directory</h1>
      <p className="muted mt-2 max-w-2xl leading-7">
        Browse every live marketplace category. Anyone offering lawful work can list a skill, trade, profession, or
        business, including nurses, doctors, engineers, insurance brokers, money brokers, lenders, NDIS providers,
        trainers, teachers, and tradespeople. Legal NDIS work can be listed for Australia. Primary coverage is Sydney,
        Central Coast, and Newcastle, New South Wales. Later launch markets use the same categories. Sample listings stay
        labelled. Listings are not medical, legal, insurance, credit, NDIS, or financial advice.
      </p>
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
