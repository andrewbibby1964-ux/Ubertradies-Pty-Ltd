import Link from "next/link";
import { ComplianceCheckNotice } from "@/components/ComplianceCheckNotice";
import { EntityBoundary } from "@/components/EntityBoundary";
import { VerifyScopeSection } from "@/components/VerifyScopeNotice";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { T } from "@/components/T";
import { OPERATOR, TRUST_READINESS_NOTICE } from "@/lib/entity";
import { LEGAL_REQUIREMENTS } from "@/lib/legal-requirements";
import { TradeLabel } from "@/components/CatalogLabel";
import { tradeName } from "@/lib/constants";
import { pageMetadata } from "@/lib/seo";

const SAFETY_ITEMS = [
  { title: "safetyConfirmBusiness", body: "safetyConfirmBusinessBody" },
  { title: "safetyConfirmAuthority", body: "safetyConfirmAuthorityBody" },
  { title: "safetyConfirmInsurance", body: "safetyConfirmInsuranceBody" },
  { title: "safetyPause", body: "safetyPauseBody" },
] as const;

const SCAM_KEYS = ["scam1", "scam2", "scam3", "scam4", "scam5", "scam6"] as const;

export const metadata = pageMetadata({
  title: "Safety and compliance",
  description:
    "Check the business, job-specific authority, insurance and warning signs before work starts. Compliance Checked is an operator document check of documents submitted by the provider, not automatic government verification. Confirm licences with the relevant authority where required.",
  path: "/safety",
});

export default function SafetyPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Safety", path: "/safety" }]} />
      <h1 className="text-4xl">
        <T k="safetyTitle" />
      </h1>
      <p className="muted mt-3 leading-7">{TRUST_READINESS_NOTICE}</p>
      <p className="muted mt-3 leading-7">
        <T k="safetyOperatorLead" vars={{ entity: OPERATOR.legalName }} />{" "}
        <Link href="/legal-identification">
          <T k="footerLegalId" />
        </Link>
      </p>
      <p className="notice mt-4 leading-7">
        <T k="platformLimits" />
      </p>
      <div className="mt-4">
        <ComplianceCheckNotice />
      </div>
      <VerifyScopeSection />

      <section className="mt-8" id="checklist">
        <h2 className="text-3xl">
          <T k="checkBeforeWork" />
        </h2>
        <p className="muted mt-2 leading-7">
          <T k="checkBeforeWorkLead" /> <T k="jurisdictionCaveat" />
        </p>
        <div className="mt-5 grid gap-4">
          {SAFETY_ITEMS.map((item) => (
            <article key={item.title} className="card p-6">
              <h3 className="text-xl">
                <T k={item.title} />
              </h3>
              <p className="muted mt-2 leading-7">
                <T k={item.body} />
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-3xl">
          <T k="scamStopTitle" />
        </h2>
        <ul className="mt-4 grid gap-3">
          {SCAM_KEYS.map((item) => (
            <li key={item} className="card p-4 leading-7">
              <T k={item} />
            </li>
          ))}
        </ul>
      </section>

      <div className="card p-6 mt-6 grid gap-4">
        <Item title="statusUnverified" body="statusUnverifiedBody" />
        <Item title="statusDocumentsSubmitted" body="statusDocumentsBody" />
        <Item title="statusUnderReview" body="statusReviewBody" />
        <Item title="statusComplianceChecked" body="statusCheckedBody" />
      </div>
      <div className="notice mt-6 leading-7">
        <T k="reviewDoesNotGuarantee" /> <T k="licensingCaveat" />{" "}
        <Link href="/readiness">
          <T k="useReadinessSnapshot" />
        </Link>{" "}
        before you commit.
      </div>
      <div className="card p-6 mt-6 leading-7">
        <h2 className="text-2xl">
          <T k="documentReadiness" />
        </h2>
        <p className="muted mt-2">
          <T k="documentReadinessLead" />
        </p>
        <ul className="mt-4 grid gap-2 text-sm">
          <li>
            <T k="safetyNeedLegalName" />
          </li>
          <li>
            <T k="safetyNeedAbn" />
          </li>
          <li>
            <T k="safetyNeedLicence" />
          </li>
          <li>
            <T k="safetyNeedInsurance" />
          </li>
          <li>
            <T k="safetyNeedHbcf" />
          </li>
          <li>
            <T k="safetyNeedContract" />{" "}
            <Link href="/building-contracts">
              <T k="footerContracts" />
            </Link>
          </li>
          <li>
            <T k="safetyNeedInsuranceReferral" />{" "}
            <Link href="/insurance">
              <T k="footerInsurance" />
            </Link>
          </li>
          <li>
            <T k="safetyNeedHealth" />
          </li>
          <li>
            <T k="safetyNeedMedicare" />
          </li>
          <li>
            <T k="safetyNeedScreening" />
          </li>
          <li>
            <T k="safetyNeedLegal" />
          </li>
          <li>
            <T k="safetyNeedTax" />
          </li>
          <li>
            <T k="safetyNeedAfsl" />
          </li>
          <li>
            <T k="safetyNeedCredit" />
          </li>
          <li>
            <T k="safetyNeedWorldwideCover" />
          </li>
          <li>
            <T k="safetyNeedWhiteCard" />
          </li>
          <li>
            <T k="safetyNeedTrainer" />
          </li>
          <li>
            <T k="safetyNeedProfession" />
          </li>
          <li>
            <T k="safetyNeedCrossCheck" />
          </li>
        </ul>
      </div>
      <section className="mt-8">
        <h2 className="text-3xl">
          <T k="legalDetailsByTrade" />
        </h2>
        <p className="muted mt-2 leading-7">
          <T k="legalDetailsLead" />
        </p>
        <div className="mt-5 grid gap-4">
          {LEGAL_REQUIREMENTS.map((item) => (
            <article key={item.slug} className="card p-6">
              <h3 className="text-xl">
                <TradeLabel slug={item.slug} fallback={tradeName(item.slug)} />
              </h3>
              <p className="muted mt-2 leading-7">{item.summary}</p>
              <ul className="mt-3 text-sm grid gap-1">
                {item.mustList.map((entry) => (
                  <li key={entry}>{entry}</li>
                ))}
              </ul>
              <p className="mt-3 text-sm">{item.officialCheck}</p>
              <a href={item.sourceHref} className="text-sm" rel="noreferrer" target="_blank">
                {item.sourceLabel}
              </a>
            </article>
          ))}
        </div>
      </section>
      <p className="mt-6">
        <Link href="/complaints">
          <T k="footerComplaints" />
        </Link>
      </p>
      <EntityBoundary />
    </div>
  );
}

function Item({
  title,
  body,
}: {
  title: "statusUnverified" | "statusDocumentsSubmitted" | "statusUnderReview" | "statusComplianceChecked";
  body: "statusUnverifiedBody" | "statusDocumentsBody" | "statusReviewBody" | "statusCheckedBody";
}) {
  return (
    <div>
      <h2 className="text-xl">
        <T k={title} />
      </h2>
      <p className="muted mt-1 leading-7">
        <T k={body} />
      </p>
    </div>
  );
}
