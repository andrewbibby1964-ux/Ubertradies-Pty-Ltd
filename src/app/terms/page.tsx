import { EntityBoundary } from "@/components/EntityBoundary";
import { DRAFT_LEGAL_FLAG, OPERATOR, PRELAUNCH_HOLD, SAMPLE_DATA_NOTICE } from "@/lib/entity";

export default function TermsPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <p className="badge badge-warn">{DRAFT_LEGAL_FLAG}</p>
      <h1 className="text-4xl mt-4">Terms of Use</h1>
      <p className="muted mt-3 leading-7">
        These draft Terms of Use are for review only and remain subject to formal legal review for {OPERATOR.legalName},
        ABN {OPERATOR.abn}, ACN {OPERATOR.acn}.
      </p>
      <div className="notice mt-6">{PRELAUNCH_HOLD}</div>
      <div className="card p-6 mt-6 grid gap-4 leading-7">
        <p>
          Uber Tradies is a referral and matching service under preparation. {OPERATOR.legalName} does not perform the
          trade work, employ tradies, set prices, supervise work, insure the work, or guarantee availability, quality,
          timing, price, safety, legality, or outcome.
        </p>
        <p>
          The job, quote, and booking screens run as a private trading workflow. Seeded listings remain synthetic sample
          data and are never charged. A non-sample booking can be paid through Stripe Checkout to {OPERATOR.legalName}.
          Tradie payouts are not sent automatically. These draft terms do not complete formal legal review.
        </p>
        <p>Tradies remain responsible for their licences, insurance, quotes, and workmanship. Customers remain responsible for the accuracy of job requests.</p>
        <p>{SAMPLE_DATA_NOTICE}</p>
        <p>
          Verification statuses are Unverified, Documents Submitted, Under Review, and Compliance Checked. Compliance
          Checked means an operator document check only. It is not automatic government verification.
        </p>
        <p>Primary launch area for this phase is Sydney, Central Coast, and Newcastle, New South Wales. Wider Australia and the global catalogue are available for private/team testing. Public cross-border launch stays held.</p>
      </div>
      <EntityBoundary />
    </div>
  );
}
