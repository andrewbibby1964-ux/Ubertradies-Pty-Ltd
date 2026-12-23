import Link from "next/link";
import { EntityBoundary } from "@/components/EntityBoundary";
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
      <h1 className="text-4xl">
        <T k="footerLegalId" />
      </h1>
      <p className="muted mt-3 leading-7">
        Uber Tradies identifies the marketplace operator and the legal identity details that each listed provider must
        supply. Clients can cross-check those details on the official register for the job location.
      </p>
      <EntityBoundary />
      <section className="card p-6 mt-6 grid gap-3 leading-7">
        <h2 className="text-2xl">Marketplace operator</h2>
        <p>
          {OPERATOR.legalName} operates Uber Tradies. ABN {OPERATOR.abn}. ACN {OPERATOR.acn}. The Australian Business
          Register lists this ABN as an active Australian private company.
        </p>
        <p>
          <a href={OPERATOR.abrUrl} rel="noreferrer" target="_blank">
            Check {OPERATOR.legalName} on ABN Lookup
          </a>
        </p>
        <p>
          Operator contact: <a href={`mailto:${OPERATOR.contactEmail}`}>{OPERATOR.contactEmail}</a>
        </p>
        <p>
          Backup contact: <a href={`mailto:${OPERATOR.backupEmail}`}>{OPERATOR.backupEmail}</a>
        </p>
      </section>
      <section className="card p-6 mt-6 grid gap-3 leading-7">
        <h2 className="text-2xl">Listed providers</h2>
        <p>
          Every live listing must include a legal name and an ABN or local business registration number, or mark a
          section N/A where it does not apply. Trade, building, health, legal, tax, finance, training, screening, and
          insurance details are collected so the listing can be identified and cross-checked.
        </p>
        <p>
          Those details are self-declared. Uber Tradies does not automatically approve a licence, registration, or
          insurance policy. Open a listing to see the supplied identity details and the official register links for that
          category.
        </p>
        <p>
          An Australian ABN on a listing can be checked on{" "}
          <a href="https://abr.business.gov.au/" rel="noreferrer" target="_blank">
            ABN Lookup
          </a>
          . Sample listings stay labelled and are not real businesses.
        </p>
        <p>
          Residential building work over the local amount needs a written contract.{" "}
          <Link href="/building-contracts">Building contracts</Link> lists the official regulator rules.
        </p>
      </section>
      <section className="card p-6 mt-6 grid gap-3 leading-7">
        <h2 className="text-2xl">AI secretary</h2>
        <p>
          {SECRETARY.displayName} is the Uber Tradies AI secretary. You can ask for her or
          him. Email: <a href={`mailto:${SECRETARY.email}`}>{SECRETARY.email}</a>.
        </p>
        <p>
          Phone: <a href={`tel:${SECRETARY.phoneTel}`}>{SECRETARY.phone}</a>
        </p>
        <Link href="/secretary" className="btn btn-primary w-fit">
          Open {SECRETARY.displayName}
        </Link>
      </section>
    </div>
  );
}
