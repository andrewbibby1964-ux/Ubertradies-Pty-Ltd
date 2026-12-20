import { EntityBoundary } from "@/components/EntityBoundary";
import { LEGAL_EFFECTIVE_DATE, OPERATOR } from "@/lib/entity";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How UBERTRADIES PTY LTD handles personal information on the Uber Tradies marketplace. Privacy questions: ubertradies@gmail.com.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <p className="badge badge-ok">Effective {LEGAL_EFFECTIVE_DATE}</p>
      <h1 className="text-4xl mt-4">Privacy Policy</h1>
      <p className="muted mt-3 leading-7">
        This Privacy Policy explains how {OPERATOR.legalName}, ABN {OPERATOR.abn}, ACN {OPERATOR.acn}, handles personal
        information on the Uber Tradies marketplace.
      </p>
      <div className="card p-6 mt-6 grid gap-4 leading-7">
        <p>
          The operator is {OPERATOR.legalName}. Account details, job requests, quotes, messages, and compliance details
          entered in this app are used to run the marketplace, match jobs, process bookings, and complete operator
          document review. The marketplace launched first in New South Wales and is now live across Australia and New
          Zealand. The
          Readiness Snapshot checklist stays in the browser session and is not sent to {OPERATOR.legalName}.
        </p>
        <p>
          Card payments for platform fees and credit packs are processed by Stripe for {OPERATOR.legalName}. Uber Tradies
          stores credit purchase status and the credit ledger. Job and service payments are settled directly between the
          parties and are not collected by Uber Tradies.
        </p>
        <p>
          Uber Tradies does not sell personal information. Access is limited to people who need it to operate the
          platform, complete a booking, or review submitted compliance documents.
        </p>
        <p>
          Privacy questions can be sent to {OPERATOR.contactEmail}. Do not send identity documents by ordinary email or
          social media.
        </p>
      </div>
      <EntityBoundary />
    </div>
  );
}
