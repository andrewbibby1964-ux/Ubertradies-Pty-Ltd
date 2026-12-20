import Link from "next/link";
import { EntityBoundary } from "@/components/EntityBoundary";
import { LICENSING_CAVEAT, OPERATOR, TRUST_READINESS_NOTICE } from "@/lib/entity";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Safety and compliance",
  description:
    "How Uber Tradies records operator document checks. Compliance Checked is not automatic government verification. Confirm licences and insurance before work starts.",
  path: "/safety",
});

export default function SafetyPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <h1 className="text-4xl">Safety & compliance / verification guide</h1>
      <p className="muted mt-3 leading-7">{TRUST_READINESS_NOTICE}</p>
      <p className="muted mt-3 leading-7">
        {OPERATOR.legalName} uses operator document-check statuses only. A listing is never described as checked by a
        government register. Automated checks against government registers are not enabled. A status applies only to the
        documents reviewed for this marketplace. It is not a global credential, licence decision, or insurance decision.
      </p>
      <div className="card p-6 mt-6 grid gap-4">
        <Item title="Unverified" body="The tradie has created a profile. No compliance documents have been submitted." />
        <Item
          title="Documents Submitted"
          body="ABN or business registration, licence and/or insurance details have been supplied for review. Submission is not approval."
        />
        <Item
          title="Under Review"
          body="An operator is checking the submitted documents for completeness and consistency. Review is incomplete while this status remains."
        />
        <Item
          title="Compliance Checked"
          body="An operator has recorded that the submitted documents were reviewed. This is an operator document check only, not an automatic check against a government register."
        />
      </div>
      <div className="notice mt-6 leading-7">
        A review does not guarantee licensing, registration, employment, insurance, work, immigration status, or
        international recognition. The regulator, issuing body, employer, or insurer makes the final decision. Confirm
        licences, insurance, and identity directly with the tradesperson before work starts, and check the relevant local
        register yourself. Do not send identity documents through ordinary email or social media. {LICENSING_CAVEAT}{" "}
        <Link href="/readiness">Use the Readiness Snapshot</Link> before you commit.
      </div>
      <div className="card p-6 mt-6 leading-7">
        <h2 className="text-2xl">Document readiness</h2>
        <p className="muted mt-2">
          Tradies can submit business, licence, and insurance details for operator review. A local licence in one country
          is not treated as approval in another. Pending means the review is incomplete. Ready for review is not
          approval. Uber Tradies does not claim automatic government licence verification.
        </p>
      </div>
      <EntityBoundary />
    </div>
  );
}

function Item({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h2 className="text-xl">{title}</h2>
      <p className="muted mt-1 leading-7">{body}</p>
    </div>
  );
}
