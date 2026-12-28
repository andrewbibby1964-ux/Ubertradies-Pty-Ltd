import { EntityBoundary } from "@/components/EntityBoundary";
import { LegalReviewPageNotice } from "@/components/LegalReviewNotice";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { T } from "@/components/T";
import { VerifyScopeSummary } from "@/components/VerifyScopeNotice";
import {
  LEGAL_EFFECTIVE_DATE,
  MARKETPLACE_DISCLAIMER,
  OFF_PLATFORM_SETTLEMENT_NOTICE,
  OPERATOR,
} from "@/lib/entity";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Platform Services Agreement",
  description:
    "Platform Services Agreement for the Uber Tradies marketplace operated by UBERTRADIES PTY LTD, ABN 72 702 459 256, ACN 702 459 256.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Platform Services Agreement", path: "/terms" }]} />
      <p className="badge badge-ok">
        <T k="effectiveDate" vars={{ date: LEGAL_EFFECTIVE_DATE }} />
      </p>
      <h1 className="text-4xl mt-4">
        <T k="termsTitle" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k="termsLead" vars={{ operator: OPERATOR.legalName, abn: OPERATOR.abn, acn: OPERATOR.acn }} />
      </p>
      <LegalReviewPageNotice />
      <VerifyScopeSummary />
      <div className="card p-6 mt-6 grid gap-4 leading-7">
        <p>{MARKETPLACE_DISCLAIMER}</p>
        <p>
          {OPERATOR.legalName} does not perform the work, employ providers, provide medical care, issue insurance, lend
          money, set prices, supervise work, insure the work, or guarantee availability, quality, timing, price, safety,
          legality, or outcome. It can direct clients and contractors to independent insurance brokers, insurers, finance
          brokers, and lenders registered on the site, and may receive a commission from those finance and insurance
          companies. It does not take a commission on the job.
        </p>
        <p>
          Anyone can register their skills and services for free. Customers can post requests for lawful work for free,
          including service requests, training inquiries, and tenders, and providers offering a lawful skill, trade,
          profession, or business can quote. Every user group is a client of {OPERATOR.legalName}. Any applicable
          platform fees and credits, such as provider lead fees and direct contact requests, are paid through Stripe
          Checkout. {OFF_PLATFORM_SETTLEMENT_NOTICE} Illegal work must not be listed or requested.
        </p>
        <p>
          Providers remain responsible for their licences, registrations, insurance, quotes, and work. Customers remain
          responsible for the accuracy of job requests. Confirm licences, professional registration, and insurance with
          the provider and the relevant local register before work starts. A licence or registration in one country is
          not treated as approval in another. Health, NDIS, legal, insurance, lending, and other regulated listings are not
          advice from {OPERATOR.legalName}.
        </p>
        <p>
          Verification statuses are Unverified, Documents Submitted, Under Review, and Compliance Checked. Compliance
          Checked means an operator document check only. It is not automatic government verification.
        </p>
        <p>
          The marketplace is in worldwide live trading. Anyone in any country can post a request, and providers in any
          other country can quote. Quotes use the job currency. Platform credits are sold in any currency supported by Stripe, converted using daily exchange rates. Licensing and registration remain
          with the responsible authority in the job location, including New Zealand bodies such as Licensed Building
          Practitioners, the Electrical Workers Registration Board, the Plumbers, Gasfitters and Drainlayers Board, and
          WorkSafe New Zealand.
        </p>
        <p>
          Questions about these terms can be sent to Administration on {OPERATOR.phone} or {OPERATOR.emails.admin},
          Enquiries at {OPERATOR.emails.enquiries}, or Administration & Operations at {OPERATOR.emails.operations}.
        </p>
      </div>
      <EntityBoundary />
    </div>
  );
}
