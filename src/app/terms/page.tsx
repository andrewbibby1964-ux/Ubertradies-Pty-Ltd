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
          {OPERATOR.legalName} does not perform the work, employ providers, provide medical care, arrange insurance or
          loans, set prices, supervise work, insure the work, or guarantee availability, quality, timing, price, safety,
          legality, or outcome.
        </p>
        <p>
          Customers can post requests for lawful work, and providers offering a lawful skill, trade, profession, or
          business can quote. A customer can book by paying an accepted quote through Stripe Checkout to{" "}
          {OPERATOR.legalName}. Sample jobs and sample quotes are never charged. Provider payouts are not sent
          automatically. Illegal work must not be listed or requested.
        </p>
        <p>
          Providers remain responsible for their licences, registrations, insurance, quotes, and work. Customers remain
          responsible for the accuracy of job requests. Confirm licences, professional registration, and insurance with
          the provider and the relevant local register before work starts. A licence or registration in one country is
          not treated as approval in another. Health, NDIS, legal, insurance, lending, and other regulated listings are not
          advice from {OPERATOR.legalName}.
        </p>
        <p>{SAMPLE_DATA_NOTICE}</p>
        <p>
          Verification statuses are Unverified, Documents Submitted, Under Review, and Compliance Checked. Compliance
          Checked means an operator document check only. It is not automatic government verification.
        </p>
        <p>
          The marketplace launched first in Sydney, Central Coast, and Newcastle, New South Wales, and is now live
          across Australia (NSW, VIC, QLD, WA, SA, TAS, ACT, and NT), New Zealand, and the United Kingdom. Next:
          Global. Australian quotes use AUD. New Zealand quotes use NZD. United Kingdom quotes use GBP. Tradie payouts
          stay held. Licensing and registration remain with the responsible state, territory, or national authority,
          including New Zealand bodies such as Licensed Building Practitioners, the Electrical Workers Registration
          Board, the Plumbers, Gasfitters and Drainlayers Board, and WorkSafe New Zealand, and United Kingdom sources
          such as Gas Safe Register, GOV.UK competent person schemes, the Health and Safety Executive, and CSCS.
        </p>
        <p>
          Questions about these terms can be sent to {OPERATOR.contactEmail}.
        </p>
      </div>
      <EntityBoundary />
    </div>
  );
}
