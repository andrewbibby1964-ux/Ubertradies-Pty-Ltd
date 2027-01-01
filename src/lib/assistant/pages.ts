import { audienceLandingByPath } from "../audience-landings";
import { ADVERTISING_PLAN, CREDIT_PACKS, FEE_TIERS, YEARLY_LEAD_PACKS } from "../credits";
import {
  LEGAL_EFFECTIVE_DATE,
  MARKETPLACE_DISCLAIMER,
  OFF_PLATFORM_SETTLEMENT_NOTICE,
  OPERATOR,
  PRIVACY_EFFECTIVE_DATE,
  TRUST_READINESS_NOTICE,
} from "../entity";
import { faqSectionsForViewer } from "../faq";
import { en } from "../i18n/dictionaries";
import { interpolate } from "../i18n/interpolate";
import { LEGAL_REQUIREMENTS } from "../legal-requirements";
import { READINESS_CHECKS } from "../readiness";
import { INSURANCE_REFERRAL_NOTICE, REFERRAL_COMMISSION_NOTICE } from "../referrals";
import {
  SITE_URL,
  WHAT_IS_UBERTRADIES_BODY,
  WHAT_IS_UBERTRADIES_DEFINITION,
  WHAT_IS_UBERTRADIES_TITLE,
} from "../seo";
import {
  MONTHLY_PLAN_CHECKOUT_CLOSED_MESSAGE,
  MONTHLY_PLANS,
  MONTHLY_PLANS_OPEN_FOR_NEW_PURCHASE,
} from "../subscription-plans";

export const SITE_PAGE_NAMES = [
  "pricing",
  "faq",
  "how-it-works",
  "safety",
  "verification",
  "complaints",
  "founding-tradies",
  "register-your-business",
  "post-a-job",
  "readiness",
  "insurance",
  "privacy",
  "terms",
  "contact",
  "upon",
  "what-is-ubertradies",
] as const;

export type SitePageName = (typeof SITE_PAGE_NAMES)[number];

export const SITE_PAGE_ROUTES: Record<SitePageName, string> = {
  pricing: "/pricing",
  faq: "/faq",
  "how-it-works": "/how-it-works",
  safety: "/safety",
  verification: "/verification",
  complaints: "/complaints",
  "founding-tradies": "/founding-tradies",
  "register-your-business": "/register-your-business",
  "post-a-job": "/post-a-job",
  readiness: "/readiness",
  insurance: "/insurance",
  privacy: "/privacy",
  terms: "/terms",
  contact: "/contact",
  upon: "/upon",
  "what-is-ubertradies": "/what-is-ubertradies",
};

export type SitePageResult = {
  found: boolean;
  url: string;
  page_text: string;
  fetched_at: string;
  error: string;
};

const PAGE_ALIASES: Record<string, SitePageName> = {
  pricing: "pricing",
  prices: "pricing",
  credits: "pricing",
  faq: "faq",
  "how-it-works": "how-it-works",
  howitworks: "how-it-works",
  safety: "safety",
  verification: "verification",
  badges: "verification",
  complaints: "complaints",
  disputes: "complaints",
  "founding-tradies": "founding-tradies",
  "register-your-business": "register-your-business",
  "post-a-job": "post-a-job",
  readiness: "readiness",
  insurance: "insurance",
  privacy: "privacy",
  terms: "terms",
  contact: "contact",
  upon: "upon",
  "what-is-ubertradies": "what-is-ubertradies",
  whatisubertradies: "what-is-ubertradies",
};

function nowIso(): string {
  return new Date().toISOString();
}

function fail(error: string, url = ""): SitePageResult {
  return { found: false, url, page_text: "", fetched_at: nowIso(), error };
}

function ok(page: SitePageName, pageText: string): SitePageResult {
  return {
    found: true,
    url: `${SITE_URL}${SITE_PAGE_ROUTES[page]}`,
    page_text: pageText.trim(),
    fetched_at: nowIso(),
    error: "",
  };
}

function t(key: keyof typeof en, vars?: Record<string, string | number>): string {
  return interpolate(en[key] ?? "", vars);
}

function lines(parts: Array<string | false | null | undefined>): string {
  return parts.filter((part): part is string => Boolean(part && part.trim())).join("\n");
}

function aud(amount: number): string {
  return `A$${amount.toFixed(amount % 1 === 0 ? 0 : 2)}`;
}

export function isSitePageName(value: string): value is SitePageName {
  return (SITE_PAGE_NAMES as readonly string[]).includes(value);
}

export function resolveSitePageName(raw: unknown): SitePageName | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim().toLowerCase();
  if (!value) return null;
  if (value.includes("://") || value.includes("\\") || value.includes("..") || value.includes("@")) return null;
  if (value.startsWith("/") || value.includes("?") || value.includes("#") || value.includes("%")) return null;
  if (/[^a-z0-9-]/.test(value)) return null;
  return PAGE_ALIASES[value] ?? (isSitePageName(value) ? value : null);
}

function pricingText(): string {
  const payg = CREDIT_PACKS.filter((pack) => pack.group !== "yearly");
  return lines([
    "Pricing",
    `These figures come from the live Ubertradies price list operated by ${OPERATOR.legalName}. Prices are in Australian dollars.`,
    "What is free",
    "Customers can post a job for free.",
    "Browsing public provider listings is free.",
    "Receiving a quote does not charge the customer a marketplace fee. Job payment stays between the customer and the provider.",
    "The current site copy says trade businesses can register for free.",
    "What needs credits",
    ...FEE_TIERS.map(
      (tier) => `${tier.label}: ${tier.credits === 0 ? "no platform credits" : `${tier.credits} credits`} — ${tier.action}.`,
    ),
    "A customer who wants a direct contact request pays for a credit pack first.",
    "Providers spend credits to unlock or quote on a live lead, unless an active lead pack or plan covers that lead.",
    "Credit packs",
    ...payg.map((pack) => `${pack.name}: ${pack.credits} ${pack.credits === 1 ? "credit" : "credits"} for ${aud(pack.amount)}`),
    "Yearly lead packs",
    ...YEARLY_LEAD_PACKS.map(
      (pack) =>
        `${pack.name}: ${pack.credits} credits for ${aud(pack.amountExGst)} + GST (${aud(pack.amount)}), lasting ${pack.durationMonths} months.`,
    ),
    `${ADVERTISING_PLAN.name}: ${aud(ADVERTISING_PLAN.amountExGst)} + GST (${aud(ADVERTISING_PLAN.amount)}) for ${ADVERTISING_PLAN.durationMonths} months.`,
    MONTHLY_PLANS_OPEN_FOR_NEW_PURCHASE ? "Monthly plans" : `Monthly plans are closed to new purchases. ${MONTHLY_PLAN_CHECKOUT_CLOSED_MESSAGE}`,
    ...(MONTHLY_PLANS_OPEN_FOR_NEW_PURCHASE
      ? MONTHLY_PLANS.map(
          (plan) =>
            `${plan.name}: ${aud(plan.amountExGst)} + GST (${aud(plan.amount)}) per month, ${plan.credits} credits, up to ${plan.maxTrades} ${plan.maxTrades === 1 ? "trade" : "trades"} and ${plan.maxRegions} ${plan.maxRegions === 1 ? "region" : "regions"}.`,
        )
      : []),
    "Do credits expire?",
    "Pay-as-you-go credit balances stay on the account. The code does not expire those balances.",
    "Yearly lead pack benefits last 12 months from payment.",
    "Legacy monthly lead packs last 31 days.",
    "Unused monthly plan credits expire when the plan renews.",
    "Annual Unlimited Lead Pack benefits last 12 months.",
    "An open job with no quotes can drop by 1 credit per day after 7 days until it becomes a free lead.",
    "When a customer receives a quote",
    "The customer can compare quotes on the job, message the provider, and accept one quote. Accepting a quote books that provider. Ubertradies does not take the job payment.",
    "Do providers pay for leads or registration?",
    "Providers pay credits to unlock or quote on leads, or they can use a yearly lead pack or Annual Unlimited. Monthly plans are closed to new purchases. Registration is currently described on the site as free for trade businesses.",
  ]);
}

function faqText(): string {
  const sections = faqSectionsForViewer(false);
  return lines([
    t("faqPageTitle"),
    t("faqPageLeadPublic"),
    ...sections.flatMap((section) => [
      t(section.titleKey),
      ...section.items.flatMap((item) => [`Q: ${t(item.questionKey)}`, `A: ${t(item.answerKey)}`]),
    ]),
  ]);
}

function howItWorksText(): string {
  return lines([
    t("howItWorksTitle"),
    t("howItWorksLead"),
    t("homeCostNote"),
    t("plainOperatorTitle"),
    t("plainOperatorBody"),
    t("plainJobsTitle"),
    t("plainJobsBody"),
    t("plainPayTitle"),
    t("plainPayBody"),
    t("plainReviewsTitle"),
    t("plainReviewsBody"),
    t("plainPrivacyTitle"),
    t("plainPrivacyBody"),
    t("howStep1Title"),
    t("howStep1Body"),
    t("howStep2Title"),
    t("howStep2Body"),
    t("howStep3Title"),
    t("howStep3Body"),
    t("howStep4Title"),
    t("howStep4Body"),
    t("howTrustSafety"),
    t("howTrustComplaints"),
    t("howTrustSupport"),
    t("howTrustPayments"),
    t("uponHowNote"),
  ]);
}

function safetyText(): string {
  return lines([
    t("safetyTitle"),
    TRUST_READINESS_NOTICE,
    t("safetyOperatorLead", { entity: OPERATOR.legalName }),
    t("platformLimits"),
    t("checkBeforeWork"),
    t("checkBeforeWorkLead"),
    t("jurisdictionCaveat"),
    t("safetyConfirmBusiness"),
    t("safetyConfirmBusinessBody"),
    t("safetyConfirmAuthority"),
    t("safetyConfirmAuthorityBody"),
    t("safetyConfirmInsurance"),
    t("safetyConfirmInsuranceBody"),
    t("safetyPause"),
    t("safetyPauseBody"),
    t("scamStopTitle"),
    t("scam1"),
    t("scam2"),
    t("scam3"),
    t("scam4"),
    t("scam5"),
    t("scam6"),
    t("statusUnverified"),
    t("statusUnverifiedBody"),
    t("statusDocumentsSubmitted"),
    t("statusDocumentsBody"),
    t("statusUnderReview"),
    t("statusReviewBody"),
    t("statusComplianceChecked"),
    t("statusCheckedBody"),
    t("reviewDoesNotGuarantee"),
    t("licensingCaveat"),
    t("documentReadiness"),
    t("documentReadinessLead"),
    t("safetyNeedLegalName"),
    t("safetyNeedAbn"),
    t("safetyNeedLicence"),
    t("safetyNeedInsurance"),
    t("safetyNeedHbcf"),
    t("safetyNeedContract"),
    t("legalDetailsByTrade"),
    t("legalDetailsLead"),
    ...LEGAL_REQUIREMENTS.flatMap((item) => [item.slug, item.summary, ...item.mustList, item.officialCheck]),
  ]);
}

function verificationText(): string {
  return lines([
    t("verificationPageTitle"),
    t("verificationPageLead"),
    t("badgeAbnChecked"),
    t("badgeAbnExplain"),
    t("badgeLicenceSupplied"),
    t("badgeLicenceExplain"),
    t("badgeOperatorReviewed"),
    t("badgeOperatorExplain"),
    t("verificationNoGuarantee"),
    "A badge is not a government check. Customers must check licences and insurance themselves.",
  ]);
}

function complaintsText(): string {
  return lines([
    t("complaintsTitle"),
    t("complaintsLead"),
    t("complaintsNotPartyTitle"),
    t("complaintsNotParty"),
    t("complaintsResolveTitle"),
    t("complaintsResolveFirst"),
    t("complaintsRegulatorTitle"),
    t("complaintsRegulator"),
  ]);
}

function foundingText(): string {
  return lines([
    t("foundingCampaignKicker"),
    t("foundingCampaignTitle"),
    t("foundingCampaignLead"),
    t("foundingBenefitRegister"),
    t("foundingBenefitListing"),
    t("foundingBenefitPresence"),
    t("foundingBenefitJobs"),
    t("foundingBenefitEarly"),
    t("foundingCampaignNoGuarantee"),
    t("foundingCampaignFocus"),
  ]);
}

function landingText(path: "/post-a-job" | "/register-your-business"): string {
  const landing = audienceLandingByPath(path);
  if (!landing) return "";
  return lines([
    t(landing.titleKey),
    t(landing.leadKey),
    t(landing.overviewKey),
    ...landing.pointKeys.map((key) => t(key)),
    t(landing.registerHintKey),
  ]);
}

function readinessText(): string {
  return lines([
    t("readinessTitle"),
    t("readinessLead", { entity: OPERATOR.legalName }),
    TRUST_READINESS_NOTICE,
    ...READINESS_CHECKS.map((check) => `${check.title}: ${check.prompt}`),
  ]);
}

function insuranceText(): string {
  return lines([t("insuranceTitle"), INSURANCE_REFERRAL_NOTICE, REFERRAL_COMMISSION_NOTICE]);
}

function privacyText(): string {
  const vars = {
    operator: OPERATOR.legalName,
    abn: OPERATOR.abn,
    acn: OPERATOR.acn,
    phone: OPERATOR.phone,
    enquiries: OPERATOR.emails.enquiries,
    admin: OPERATOR.emails.admin,
    operations: OPERATOR.emails.operations,
    date: PRIVACY_EFFECTIVE_DATE,
  };
  return lines([
    t("privacyTitle"),
    t("privacyLead", vars),
    t("privacyOperatorBody", vars),
    t("privacyStripeBody", vars),
    t("privacyNoSellBody"),
    t("privacyQuestionsBody", vars),
    t("privacyVoiceTitle"),
    t("privacyVoiceBody", vars),
    t("privacyAlertsTitle"),
    t("privacyAlertsBody"),
    t("privacyCookiesTitle"),
    t("privacyCookiesBody"),
    t("privacyOverseasTitle"),
    t("privacyOverseasBody"),
    t("privacyRetentionTitle"),
    t("privacyRetentionBody"),
    t("privacyRightsTitle"),
    t("privacyRightsBody", vars),
    t("privacyComplaintsTitle"),
    t("privacyComplaintsBody", vars),
  ]);
}

function termsText(): string {
  return lines([
    t("termsTitle"),
    t("termsLead", { operator: OPERATOR.legalName, abn: OPERATOR.abn, acn: OPERATOR.acn }),
    MARKETPLACE_DISCLAIMER,
    `${OPERATOR.legalName} does not perform the work, employ providers, provide medical care, issue insurance, lend money, set prices, supervise work, insure the work, or guarantee availability, quality, timing, price, safety, legality, or outcome.`,
    OFF_PLATFORM_SETTLEMENT_NOTICE,
    "Verification statuses are Unverified, Documents Submitted, Under Review, and Compliance Checked. Compliance Checked means an operator document check only. It is not automatic government verification.",
    `Questions about these terms can be sent to Administration on ${OPERATOR.phone} or ${OPERATOR.emails.admin}, Enquiries at ${OPERATOR.emails.enquiries}, or Administration & Operations at ${OPERATOR.emails.operations}.`,
    `Effective ${LEGAL_EFFECTIVE_DATE}.`,
  ]);
}

function contactText(): string {
  return lines([
    t("contactPageTitle"),
    t("contactPageLead"),
    t("officialEmailNote"),
    `Enquiries: ${OPERATOR.emails.enquiries}`,
    `Support: ${OPERATOR.emails.support}`,
    `Administration: ${OPERATOR.phone} · ${OPERATOR.emails.admin}`,
    `Help: ${OPERATOR.emails.help}`,
    `Administration & Operations: ${OPERATOR.emails.operations}`,
    `Direct / Owner: ${OPERATOR.emails.owner}`,
  ]);
}

function uponText(): string {
  return lines([
    t("uponPageTitle"),
    t("uponPageLead"),
    t("uponPledgeTitle"),
    t("uponPledgeBody"),
    t("uponIndependenceTitle"),
    t("uponFounderStatement"),
    t("uponIndependenceBody"),
    t("uponStatusTitle"),
    t("uponStatusBody"),
    t("uponLocalTitle"),
    t("uponLocalBody"),
    t("uponMissionTitle"),
    t("uponMissionBody"),
    t("uponFishTitle"),
    t("uponFishBody"),
  ]);
}

function pageText(page: SitePageName): string {
  switch (page) {
    case "pricing":
      return pricingText();
    case "faq":
      return faqText();
    case "how-it-works":
      return howItWorksText();
    case "safety":
      return safetyText();
    case "verification":
      return verificationText();
    case "complaints":
      return complaintsText();
    case "founding-tradies":
      return foundingText();
    case "register-your-business":
      return landingText("/register-your-business");
    case "post-a-job":
      return landingText("/post-a-job");
    case "readiness":
      return readinessText();
    case "insurance":
      return insuranceText();
    case "privacy":
      return privacyText();
    case "terms":
      return termsText();
    case "contact":
      return contactText();
    case "upon":
      return uponText();
    case "what-is-ubertradies":
      return lines([WHAT_IS_UBERTRADIES_TITLE, WHAT_IS_UBERTRADIES_DEFINITION, ...WHAT_IS_UBERTRADIES_BODY]);
    default: {
      const exhaustive: never = page;
      return exhaustive;
    }
  }
}

export function getSitePage(page: unknown): SitePageResult {
  const resolved = resolveSitePageName(page);
  if (!resolved) {
    return fail("That page is not on the assistant allowlist.");
  }
  try {
    const text = pageText(resolved);
    if (!text) return fail("The page could not be loaded.", `${SITE_URL}${SITE_PAGE_ROUTES[resolved]}`);
    return ok(resolved, text);
  } catch {
    return fail("The page could not be loaded.", `${SITE_URL}${SITE_PAGE_ROUTES[resolved]}`);
  }
}

export function siteContactDetails(): {
  support: string;
  enquiries: string;
  administrationPhone: string;
  administrationEmail: string;
  help: string;
  operations: string;
  owner: string;
} {
  return {
    support: OPERATOR.emails.support,
    enquiries: OPERATOR.emails.enquiries,
    administrationPhone: OPERATOR.phone,
    administrationEmail: OPERATOR.emails.admin,
    help: OPERATOR.emails.help,
    operations: OPERATOR.emails.operations,
    owner: OPERATOR.emails.owner,
  };
}
