import Link from "next/link";
import {
  BUILDING_CONTRACT_RULES,
  FAIR_TRADING_CONTRACTS,
  FAIR_TRADING_STYLE_CLAUSES,
} from "@/lib/building-contracts";
import { T } from "@/components/T";
import { OPERATOR } from "@/lib/entity";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Building contracts",
  description:
    "The Fair Trading home building contract, when a written contract is required, and how Uber Tradies puts that contract on the job.",
  path: "/building-contracts",
});

export default function BuildingContractsPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <h1 className="text-4xl">
        <T k="footerContracts" />
      </h1>
      <p className="muted mt-3 leading-7">
        Uber Tradies uses the Fair Trading home building contract because it sets out a fair deal for the client and the
        contractor. Building Commission NSW now publishes that contract. After a quote is accepted, the provider can
        issue the contract on the job, including any stage payments. {OPERATOR.legalName} is not a party to that
        contract.
      </p>
      <section className="card p-6 mt-6 grid gap-3 leading-7">
        <h2 className="text-2xl">Fair Trading home building contract</h2>
        <p>
          For NSW residential work, use the official Fair Trading contract. Work over $5,000 and up to $20,000 uses the
          small jobs contract. Work over $20,000 uses the large jobs contract. Both parties should read the Consumer
          Building Guide before signing. For work over $20,000, the owner should also complete the checklist.
        </p>
        <p>
          <a href={FAIR_TRADING_CONTRACTS.smallJobs} rel="noreferrer" target="_blank">
            Download the Fair Trading contract for work over $5,000 and up to $20,000
          </a>
        </p>
        <p>
          <a href={FAIR_TRADING_CONTRACTS.largeJobs} rel="noreferrer" target="_blank">
            Download the Fair Trading contract for work over $20,000
          </a>
        </p>
        <p>
          <a href={FAIR_TRADING_CONTRACTS.consumerGuide} rel="noreferrer" target="_blank">
            Consumer Building Guide
          </a>
          {" · "}
          <a href={FAIR_TRADING_CONTRACTS.ownerChecklist} rel="noreferrer" target="_blank">
            Owner checklist for contracts over $20,000
          </a>
        </p>
      </section>
      <section className="card p-6 mt-6 grid gap-3 leading-7">
        <h2 className="text-2xl">Uber Tradies contract on the job</h2>
        <p>
          The contract issued on a job follows the Fair Trading contract. It records the parties, licence, scope, price,
          stage payments, warranties, variations, cooling-off, insurance, and disputes. It is written for this website.
          For NSW residential work, also download and sign the official Fair Trading contract.
        </p>
        <div className="grid gap-3">
          {FAIR_TRADING_STYLE_CLAUSES.map((clause) => (
            <article key={clause.title}>
              <h3 className="text-xl">{clause.title}</h3>
              <p className="muted">{clause.body}</p>
            </article>
          ))}
        </div>
      </section>
      <p className="notice mt-4 leading-7">
        These notes follow the published regulator pages. Thresholds can change. Confirm the current rule with the
        official authority before work starts. Where the law requires a prescribed contract, use that official contract
        or a contract that contains every required term.
      </p>
      <div className="mt-6 grid gap-4">
        {BUILDING_CONTRACT_RULES.map((rule) => (
          <article key={rule.jurisdiction} className="card p-6 grid gap-2 leading-7">
            <h2 className="text-2xl">{rule.jurisdiction}</h2>
            <p className="muted">{rule.authority}</p>
            <p className="font-semibold">{rule.contractName}</p>
            <p>{rule.summary}</p>
            {rule.coolingOff ? <p>Cooling-off: {rule.coolingOff}.</p> : null}
            <p>
              <a href={rule.officialUrl} rel="noreferrer" target="_blank">
                Official contract rules
              </a>
              {" · "}
              <a href={rule.officialContractUrl} rel="noreferrer" target="_blank">
                Official contract or guide
              </a>
            </p>
          </article>
        ))}
      </div>
      <p className="mt-6">
        <Link href="/safety">Back to safety and compliance</Link>
      </p>
    </div>
  );
}
