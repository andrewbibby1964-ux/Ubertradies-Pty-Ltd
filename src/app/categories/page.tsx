import Link from "next/link";
import { CATEGORY_GROUPS, TRADES } from "@/lib/constants";

export default function CategoriesPage() {
  return (
    <div className="shell py-10">
      <h1 className="text-4xl">Trade and training directory</h1>
      <p className="muted mt-2 max-w-2xl leading-7">
        Browse trade categories and training categories for the live marketplace. Trainers and educators can list nurse
        education, trade teaching, classroom teaching, English language teaching, tutoring, workplace training, and other
        education work. Primary coverage is Sydney, Central Coast, and Newcastle, New South Wales. Later launch markets
        use the same categories. Sample listings stay labelled.
      </p>
      {CATEGORY_GROUPS.map((group) => (
        <section key={group.id} className="mt-8">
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
