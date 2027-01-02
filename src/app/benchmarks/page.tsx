import { BenchmarksHub } from "@/components/BenchmarksHub";
import { JsonLd } from "@/components/JsonLd";
import { T } from "@/components/T";
import { TradiePricingGate } from "@/components/TradiePricingGate";
import { OPERATOR } from "@/lib/entity";
import { benchmarksPageJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Tradie benchmarks",
  description:
    "Sign in as a tradie to view published Australian trade-rate and lead-cost benchmarks from UBERTRADIES PTY LTD.",
  path: "/benchmarks",
});

const FAQS = [
  { q: "benchmarksFaq1Q", a: "benchmarksFaq1A" },
  { q: "benchmarksFaq2Q", a: "benchmarksFaq2A" },
  { q: "benchmarksFaq3Q", a: "benchmarksFaq3A" },
  { q: "benchmarksFaq4Q", a: "benchmarksFaq4A" },
] as const;

export default function BenchmarksPage() {
  return (
    <TradiePricingGate>
      <div className="shell py-10">
        <JsonLd data={benchmarksPageJsonLd()} />
        <p className="badge badge-ok">
          <T k="benchmarksBadge" />
        </p>
        <h1 className="text-4xl mt-4">
          <T k="benchmarksPageTitle" />
        </h1>
        <p className="muted mt-3 max-w-3xl leading-7">
          <T k="benchmarksPageLead" />
        </p>
        <p className="notice mt-4 max-w-3xl leading-7">
          <T k="benchmarksDisclaimer" />
        </p>
        <BenchmarksHub />
        <section className="mt-12" aria-labelledby="benchmarks-faq-heading">
          <h2 id="benchmarks-faq-heading" className="text-3xl">
            <T k="benchmarksFaqTitle" />
          </h2>
          <div className="mt-6 grid gap-4">
            {FAQS.map((item) => (
              <article key={item.q} className="card p-6">
                <h3 className="text-2xl">
                  <T k={item.q} />
                </h3>
                <p className="muted mt-2 leading-7">
                  <T k={item.a} />
                </p>
              </article>
            ))}
          </div>
        </section>
        <p className="muted mt-8 leading-7">
          <T k="benchmarksOperatorNote" vars={{ entity: OPERATOR.legalName, abn: OPERATOR.abn, acn: OPERATOR.acn }} />
        </p>
      </div>
    </TradiePricingGate>
  );
}
