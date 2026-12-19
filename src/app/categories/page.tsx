import Link from "next/link";
import { TRADES } from "@/lib/constants";

export default function CategoriesPage() {
  return (
    <div className="shell py-10">
      <h1 className="text-4xl">Trade category directory</h1>
      <p className="muted mt-2 max-w-2xl leading-7">
        Browse trade categories for the live NSW marketplace. Primary coverage is Sydney, Central Coast, and Newcastle,
        New South Wales. Wider Australia and the global sample catalogue use the same trades. Sample listings stay
        labelled. Cross-border live pathways stay deferred.
      </p>
      <div className="grid-cards mt-8">
        {TRADES.map((trade) => (
          <Link key={trade.slug} href={`/tradies?trade=${trade.slug}`} className="card p-6 no-underline">
            <h2 className="text-2xl">{trade.name}</h2>
            <p className="muted mt-2">{trade.blurb}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
