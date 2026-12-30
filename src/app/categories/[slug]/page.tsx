import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { T } from "@/components/T";
import { TradieCard } from "@/components/TradieCard";
import { CATEGORY_PAGES, categoryPage, categoryPagePath } from "@/lib/category-pages";
import { resolveQuickSearchLocation } from "@/lib/home-quick-search";
import { listReviewsForTradie, listTradies } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORY_PAGES.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const page = categoryPage((await params).slug);
  if (!page) return {};
  return pageMetadata({
    title: page.englishTitle,
    description: "Find registered businesses for this service, search by location, and post a job.",
    path: categoryPagePath(page.slug),
  });
}

export default async function CategoryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ location?: string }>;
}) {
  const page = categoryPage((await params).slug);
  if (!page) notFound();
  const location = ((await searchParams).location ?? "").trim();
  const resolved = resolveQuickSearchLocation(location);
  const tradies = await listTradies({
    trades: [...page.trades],
    suburb: resolved.suburb || undefined,
    region: resolved.region || undefined,
    country: resolved.country || undefined,
  }).catch(() => []);
  const reviews = (
    await Promise.all(tradies.slice(0, 8).map((tradie) => listReviewsForTradie(tradie.id).catch(() => [])))
  )
    .flat()
    .slice(0, 6);

  return (
    <div className="shell py-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: page.slug,
          description: "Registered business profiles for this service on Uber Tradies.",
        }}
      />
      <p className="text-sm">
        <Link href="/categories">
          <T k="footerDirectory" />
        </Link>
      </p>
      <h1 className="text-4xl mt-3">
        <T k={page.titleKey} />
      </h1>
      <p className="muted mt-3 max-w-3xl leading-7">
        <T k={page.descriptionKey} />
      </p>
      <form className="card p-4 mt-6 grid gap-3 sm:grid-cols-[1fr_auto]" action={categoryPagePath(page.slug)} method="get">
        <label className="field">
          <span>
            <T k="homeSearchLocation" />
          </span>
          <input className="input" name="location" defaultValue={location} placeholder="" />
        </label>
        <button className="btn btn-primary self-end" type="submit">
          <T k="homeFindProfessional" />
        </button>
      </form>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={`/jobs/new?trade=${page.jobTrade}`} className="btn btn-primary">
          <T k="postJob" />
        </Link>
        <Link href="/how-it-works" className="btn btn-ghost">
          <T k="navHowItWorks" />
        </Link>
      </div>
      <section className="mt-8 grid gap-4">
        {tradies.length === 0 ? (
          <p className="notice leading-7">
            <T k="categoryEmpty" />
          </p>
        ) : (
          tradies.map((tradie) => <TradieCard key={tradie.id} tradie={tradie} />)
        )}
      </section>
      <section className="mt-8">
        <h2 className="text-2xl">
          <T k="categoryReviewsTitle" />
        </h2>
        {reviews.length === 0 ? (
          <p className="muted mt-3 leading-7">
            <T k="categoryReviewsEmpty" />
          </p>
        ) : (
          <div className="mt-4 grid gap-3">
            {reviews.map((review) => (
              <article key={review.id} className="card p-4">
                <p className="font-semibold">
                  {review.rating} ★ · {review.customer_name}
                </p>
                <p className="muted text-sm mt-1">{review.comment}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
