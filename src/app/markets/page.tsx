import Link from "next/link";
import { MARKETS, phaseLabel } from "@/lib/constants";
import { OPERATOR } from "@/lib/entity";
import { tradieCountsByRegion } from "@/lib/queries";

export default async function MarketsPage() {
  const counts = await tradieCountsByRegion();
  const countFor = (region: string) => counts.find((row) => row.region === region)?.n ?? 0;
  const groups = [
    { phase: "launch" as const, title: "NSW launch markets", intro: "Primary private trading area for this phase." },
    { phase: "australia" as const, title: "Wider Australia", intro: "Australian catalogue markets for private/team testing." },
    {
      phase: "global" as const,
      title: "Global catalogue",
      intro: "International markets open for private/team browsing and test jobs. Public cross-border launch stays held.",
    },
  ];

  return (
    <div className="shell py-10">
      <p className="badge badge-warn">Global trading catalogue</p>
      <h1 className="text-4xl mt-4">Markets</h1>
      <p className="muted mt-3 max-w-3xl leading-7">
        Uber Tradies is building a global trades marketplace for {OPERATOR.legalName}. Sydney, the Central Coast, and
        Newcastle remain the primary launch area. Wider Australia and the global catalogue are available here for
        private/team testing. Listings are synthetic samples. Public internet listing, international checkout, and tradie
        payouts stay held.
      </p>
      {groups.map((group) => (
        <section key={group.phase} className="mt-10">
          <h2 className="text-3xl">{group.title}</h2>
          <p className="muted mt-2 max-w-3xl leading-7">{group.intro}</p>
          <div className="grid-cards mt-5">
            {MARKETS.filter((market) => market.phase === group.phase).map((market) => (
              <Link
                key={market.region}
                href={`/tradies?region=${encodeURIComponent(market.region)}`}
                className="card p-5 no-underline"
              >
                <p className="text-sm font-semibold text-[var(--copper)]">
                  {market.country} · {market.currency}
                </p>
                <h3 className="text-2xl mt-1">{market.region}</h3>
                <p className="muted text-sm mt-2 leading-6">{market.blurb}</p>
                <p className="mt-4 text-sm font-medium">
                  {countFor(market.region)} sample {countFor(market.region) === 1 ? "listing" : "listings"} ·{" "}
                  {phaseLabel(market.phase)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
