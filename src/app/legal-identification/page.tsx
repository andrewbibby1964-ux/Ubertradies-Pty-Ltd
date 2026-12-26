import Link from "next/link";
import { EntityBoundary } from "@/components/EntityBoundary";
import { OfficialContacts } from "@/components/OfficialContacts";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { T } from "@/components/T";
import { OPERATOR, SECRETARY } from "@/lib/entity";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Legal identification",
  description:
    "How Uber Tradies legally identifies the operator, listed businesses, and self-declared credentials on the marketplace.",
  path: "/legal-identification",
});

export default function LegalIdentificationPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Legal identification", path: "/legal-identification" }]} />
      <h1 className="text-4xl">
        <T k="footerLegalId" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k="legalIdLead" />
      </p>
      <EntityBoundary />
      <section className="card p-6 mt-6 grid gap-3 leading-7">
        <h2 className="text-2xl">
          <T k="marketplaceOperator" />
        </h2>
        <p>
          <T k="operatorOperates" vars={{ entity: OPERATOR.legalName, abn: OPERATOR.abn, acn: OPERATOR.acn }} />
        </p>
        <p>
          <a href={OPERATOR.abrUrl} rel="noreferrer" target="_blank">
            <T k="checkEntityOnAbr" vars={{ entity: OPERATOR.legalName }} />
          </a>
        </p>
        <OfficialContacts />
      </section>
      <section className="card p-6 mt-6 grid gap-3 leading-7">
        <h2 className="text-2xl">
          <T k="listedProviders" />
        </h2>
        <p>
          <T k="listedProvidersLead" />
        </p>
        <p>
          <T k="listedProvidersSelfDeclared" />
        </p>
        <p>
          <T k="listedProvidersAbnCheck" />{" "}
          <a href="https://abr.business.gov.au/" rel="noreferrer" target="_blank">
            ABN Lookup
          </a>
        </p>
        <p>
          <T k="listedProvidersContract" />{" "}
          <Link href="/building-contracts">
            <T k="footerContracts" />
          </Link>
        </p>
      </section>
      <section className="card p-6 mt-6 grid gap-3 leading-7">
        <h2 className="text-2xl">
          <T k="aiSecretary" />
        </h2>
        <p>
          <T k="secretaryIsAi" vars={{ name: SECRETARY.displayName }} />
        </p>
        <p>
          <T k="administrationLabel" />:{" "}
          <a href={`tel:${SECRETARY.phoneTel}`}>
            <bdi dir="ltr">{SECRETARY.phone}</bdi>
          </a>
        </p>
        <Link href="/secretary" className="btn btn-primary w-fit">
          <T k="openSecretary" vars={{ name: SECRETARY.displayName }} />
        </Link>
      </section>
    </div>
  );
}
