import { EntityBoundary } from "@/components/EntityBoundary";
import { FaqBoard } from "@/components/FaqBoard";
import { JsonLd } from "@/components/JsonLd";
import { T } from "@/components/T";
import { localeFromPageSearch } from "@/lib/page-locale";
import { faqPageJsonLd, pageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/auth";
import { canViewTradiePricing } from "@/lib/tradie-access";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  return pageMetadata({
    title: "Frequently asked questions",
    description:
      "Answers about posting jobs, quotes, verification, the 24-language Voice Guide, and official UBERTRADIES PTY LTD contacts.",
    path: "/faq",
    locale: await localeFromPageSearch(searchParams),
  });
}

export default async function FaqPage() {
  const showTradiePricing = canViewTradiePricing(await getCurrentUser());
  return (
    <div className="shell py-10 max-w-3xl">
      <JsonLd data={faqPageJsonLd(showTradiePricing)} />
      <p className="badge badge-ok">
        <T k="faqPageTitle" />
      </p>
      <h1 className="text-4xl mt-4">
        <T k="faqPageTitle" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k={showTradiePricing ? "faqPageLead" : "faqPageLeadPublic"} />
      </p>
      <FaqBoard showTradiePricing={showTradiePricing} />
      <div className="mt-8">
        <EntityBoundary />
      </div>
    </div>
  );
}
