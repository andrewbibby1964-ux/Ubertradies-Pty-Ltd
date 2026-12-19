import { EntityBoundary } from "@/components/EntityBoundary";
import { DRAFT_LEGAL_FLAG, OPERATOR, PRELAUNCH_HOLD } from "@/lib/entity";

export default function PrivacyPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <p className="badge badge-warn">{DRAFT_LEGAL_FLAG}</p>
      <h1 className="text-4xl mt-4">Privacy Policy</h1>
      <p className="muted mt-3 leading-7">
        This draft Privacy Policy is for review of the controlled private/team pre-launch. It is not final legal advice
        and will be replaced after formal legal review for {OPERATOR.legalName}, ABN {OPERATOR.abn}, ACN {OPERATOR.acn}.
      </p>
      <div className="notice mt-6">{PRELAUNCH_HOLD}</div>
      <div className="card p-6 mt-6 grid gap-4 leading-7">
        <p>
          The named operator for this draft is {OPERATOR.legalName}. Account details, job requests, quotes, messages, and
          compliance details entered in this app are used for the private/team test workflow and operator document
          review.
        </p>
        <p>
          Card payments, when Stripe is connected, are processed by Stripe. This draft records that payment status is
          stored with the booking. Tradie payouts stay held. This draft is still pending formal legal review.
        </p>
        <p>This draft does not sell personal information. Access is limited to people who need it to run the test workflow or operate the platform.</p>
        <p>Privacy contact details will be confirmed in the reviewed policy. Do not send identity documents by ordinary email or social media.</p>
      </div>
      <EntityBoundary />
    </div>
  );
}
