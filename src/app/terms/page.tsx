import { EntityBoundary } from "@/components/EntityBoundary";
import { LEGAL_EFFECTIVE_DATE, MARKETPLACE_DISCLAIMER, OPERATOR, SAMPLE_DATA_NOTICE } from "@/lib/entity";

export default function TermsPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <p className="badge badge-ok">Effective {LEGAL_EFFECTIVE_DATE}</p>
      <h1 className="text-4xl mt-4">Terms of Use</h1>
      <p className="muted mt-3 leading-7">
        These Terms of Use apply to the Uber Tradies marketplace operated by {OPERATOR.legalName}, ABN {OPERATOR.abn},
        ACN {OPERATOR.acn}.
      </p>
      <div className="card p-6 mt-6 grid gap-4 leading-7">
        <p>{MARKETPLACE_DISCLAIMER}</p>
        <p>
          {OPERATOR.legalName} does not perform the trade work, employ tradies, set prices, supervise work, insure the
          work, or guarantee availability, quality, timing, price, safety, legality, or outcome.
        </p>
        <p>
          Customers can post job requests, tradies can quote, and a customer can book by paying an accepted quote through
          Stripe Checkout to {OPERATOR.legalName}. Sample jobs and sample quotes are never charged. Tradie payouts are
          not sent automatically.
        </p>
        <p>
          Tradies remain responsible for their licences, insurance, quotes, and workmanship. Customers remain responsible
          for the accuracy of job requests. Confirm licences and insurance with the tradesperson and the relevant NSW or
          Australian register before work starts.
        </p>
        <p>{SAMPLE_DATA_NOTICE}</p>
        <p>
          Verification statuses are Unverified, Documents Submitted, Under Review, and Compliance Checked. Compliance
          Checked means an operator document check only. It is not automatic government verification.
        </p>
        <p>
          Primary service area is Sydney, Central Coast, and Newcastle, New South Wales. Wider Australia is available for
          live Australian jobs. The global catalogue shows labelled sample listings. Cross-border live pathways stay
          deferred.
        </p>
        <p>
          Questions about these terms can be sent to {OPERATOR.contactEmail}.
        </p>
      </div>
      <EntityBoundary />
    </div>
  );
}
