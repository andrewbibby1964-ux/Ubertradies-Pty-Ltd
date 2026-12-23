import Link from "next/link";
import { CATEGORY_GROUPS, TRADES, tradeName } from "@/lib/constants";
import { credentialsForTrades } from "@/lib/credentials";
import { legalRequirementFor } from "@/lib/legal-requirements";
import { JURISDICTION_CAVEAT, OCCUPATION_FAMILIES, PLATFORM_LIMITS } from "@/lib/roadmap";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Skills, professions, and business directory",
  description:
    "Browse every live Uber Tradies occupation family and category, including trades, labour, apprenticeships, training, health, engineering, technology, professional services, creative work, and hospitality.",
  path: "/categories",
});

export default function CategoriesPage() {
  return (
    <div className="shell py-10">
      <h1 className="text-4xl">Skills, professions, and business directory</h1>
      <p className="muted mt-2 max-w-3xl leading-7">
        Every user group can find a place here: tradespeople, labourers, apprentices, trainees, nurses, nurse educators,
        teachers, trainers, engineers, architects, technology specialists, computer repairers, accountants, lawyers,
        solicitors, doctors, hospitality, creative workers, business owners, homeowners, government departments, and
        project teams. Anyone offering lawful work can list a skill, trade, profession, or business. Government and
        institutional buyers can post tenders. Live coverage is worldwide. Sample listings stay labelled.
      </p>
      <p className="notice mt-4 leading-7">{PLATFORM_LIMITS}</p>
      <section className="mt-8">
        <h2 className="text-2xl">Occupation families</h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          Start broad, then get specific. These families match the public roadmap and link into live marketplace
          browsing. A category is a discovery aid, not proof of permission to perform regulated work.
        </p>
        <div className="grid-cards mt-4">
          {OCCUPATION_FAMILIES.map((family) => (
            <article key={family.id} id={family.id} className="card p-6">
              <h3 className="text-2xl">{family.title}</h3>
              <p className="mt-2">{family.examples}</p>
              <p className="muted mt-2 leading-6">{family.checks}</p>
              <p className="mt-3 text-sm">{family.trades.map((trade) => tradeName(trade)).join(", ")}</p>
              <p className="muted mt-3 text-sm leading-6">
                Each category below lists the credential details that apply to that work.
              </p>
              <Link href={`/tradies?trade=${family.trades[0]}`} className="btn btn-ghost mt-4 !py-1.5 !px-3 text-sm">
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
                <ul className="mt-3 text-sm grid gap-1">
                  {credentialsForTrades([trade.slug]).map((item) => (
                    <li key={`${trade.slug}-${item.field}-${item.label}`}>
                      {item.label}
                      {item.required ? "" : " (if it applies)"}
                    </li>
                  ))}
                </ul>
                {legalRequirementFor(trade.slug) ? (
                  <p className="muted mt-3 text-sm leading-6">{legalRequirementFor(trade.slug)?.summary}</p>
                ) : null}
              </Link>
            ))}
          </div>
        </section>
      ))}
      <p className="notice mt-8 leading-7">{JURISDICTION_CAVEAT}</p>
    </div>
  );
}
