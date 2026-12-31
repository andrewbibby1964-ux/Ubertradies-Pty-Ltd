import Link from "next/link";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { T } from "@/components/T";
import { OPERATOR } from "@/lib/entity";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Complaints and disputes",
  description:
    "How to raise a complaint or dispute on Uber Tradies. The parties try to resolve the work first, then use the relevant local regulator. Uber Tradies is not a party to the work contract.",
  path: "/complaints",
});

export default function ComplaintsPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Complaints and disputes", path: "/complaints" }]} />
      <h1 className="text-4xl">
        <T k="complaintsTitle" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k="complaintsLead" />
      </p>
      <section className="card p-6 mt-6">
        <h2 className="text-2xl">
          <T k="complaintsNotPartyTitle" />
        </h2>
        <p className="mt-3 leading-7">
          <T k="complaintsNotParty" />
        </p>
      </section>
      <section className="card p-6 mt-6">
        <h2 className="text-2xl">
          <T k="complaintsResolveTitle" />
        </h2>
        <p className="mt-3 leading-7">
          <T k="complaintsResolveFirst" />
        </p>
      </section>
      <section className="card p-6 mt-6">
        <h2 className="text-2xl">
          <T k="complaintsRegulatorTitle" />
        </h2>
        <p className="mt-3 leading-7">
          <T k="complaintsRegulator" />
        </p>
      </section>
      <p className="muted mt-6 leading-7">
        {OPERATOR.legalName} · ABN {OPERATOR.abn} · ACN {OPERATOR.acn}
      </p>
      <p className="mt-4">
        <Link href="/safety">
          <T k="footerSafety" />
        </Link>
        {" · "}
        <Link href="/contact">
          <T k="contactPageTitle" />
        </Link>
      </p>
    </div>
  );
}
