import { EntityBoundary } from "@/components/EntityBoundary";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { T } from "@/components/T";
import { OPERATOR } from "@/lib/entity";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "10% of proceeds to UPON",
  description:
    "UPON (United People of Nations) is an independent initiative of Ubertradies founder Andrew Bibby. It has no connection with the United Nations. UPON is not yet a registered charity.",
  path: "/upon",
});

const SECTIONS = [
  { title: "uponPledgeTitle", body: "uponPledgeBody" },
  { title: "uponIndependenceTitle", body: "uponIndependenceBody" },
  { title: "uponStatusTitle", body: "uponStatusBody" },
  { title: "uponLocalTitle", body: "uponLocalBody" },
  { title: "uponMissionTitle", body: "uponMissionBody" },
  { title: "uponFishTitle", body: "uponFishBody" },
] as const;

export default function UponPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "UPON", path: "/upon" }]} />
      <p className="badge badge-ok">
        <T k="uponHomeBadge" />
      </p>
      <h1 className="text-4xl mt-4">
        <T k="uponPageTitle" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k="uponPageLead" />
      </p>
      <p className="notice mt-4 leading-7">
        <T k="uponFounderStatement" />
      </p>
      <p className="notice mt-4 leading-7">
        <T k="uponIndependenceBody" />
      </p>
      <div className="mt-8 grid gap-4">
        {SECTIONS.map((section) => (
          <section key={section.title} className="card p-6">
            <h2 className="text-2xl">
              <T k={section.title} />
            </h2>
            <p className="muted mt-2 leading-7">
              <T k={section.body} />
            </p>
          </section>
        ))}
      </div>
      <p className="muted mt-6 leading-7">
        <T k="uponOperatorNote" vars={{ entity: OPERATOR.legalName, abn: OPERATOR.abn, acn: OPERATOR.acn }} />
      </p>
      <EntityBoundary />
    </div>
  );
}
