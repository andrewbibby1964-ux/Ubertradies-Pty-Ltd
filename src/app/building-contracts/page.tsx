import Link from "next/link";
import { BUILDING_CONTRACT_RULES } from "@/lib/building-contracts";
import { OPERATOR } from "@/lib/entity";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Building contracts",
  description:
    "When residential building work needs a written contract, and how Uber Tradies puts that contract on the job.",
  path: "/building-contracts",
});

export default function BuildingContractsPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <h1 className="text-4xl">Building contracts</h1>
      <p className="muted mt-3 leading-7">
        Building regulators require a written contract once residential building work passes a set amount. The amount
        depends on the state, territory, or country. After a quote is accepted, the provider can issue the contract on
        the job, including any stage payments. {OPERATOR.legalName} is not a party to that contract.
      </p>
      <p className="notice mt-4 leading-7">
        These notes follow the published regulator pages. Thresholds can change. Confirm the current rule with the
        official authority before work starts. Where the law requires a prescribed contract, use that official contract
        or a contract that contains every required term. The Uber Tradies contract form records the agreed parties,
        licence, scope, price, and stage payments on the website.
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
