import { EntityBoundary } from "@/components/EntityBoundary";
import { FaqBoard } from "@/components/FaqBoard";
import { JsonLd } from "@/components/JsonLd";
import { T } from "@/components/T";
import { faqPageJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Frequently asked questions",
  description:
    "Answers about posting jobs, quotes and SMS or email updates, verification, genuine recommendations, the 24-language Voice Guide, yearly lead credit packs, pay per lead, UPON, and official UBERTRADIES PTY LTD contacts.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <JsonLd data={faqPageJsonLd()} />
      <p className="badge badge-ok">
        <T k="faqPageTitle" />
      </p>
      <h1 className="text-4xl mt-4">
        <T k="faqPageTitle" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k="faqPageLead" />
      </p>
      <FaqBoard />
      <div className="mt-8">
        <EntityBoundary />
      </div>
    </div>
  );
}
