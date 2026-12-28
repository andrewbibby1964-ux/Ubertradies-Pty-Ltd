import type { MessageKey } from "./i18n/dictionaries";
import {
  SITE_URL,
  absoluteUrl,
  breadcrumbJsonLd,
  organizationJsonLd,
  pageMetadata,
  truncateDescription,
} from "./seo";
import { OPERATOR } from "./entity";

export const AUDIENCE_LANDING_PATHS = [
  "/find-a-tradie",
  "/find-a-contractor",
  "/find-work",
  "/post-a-job",
  "/register-your-business",
  "/professional-services",
  "/training-and-skills",
  "/international-marketplace",
] as const;

export type AudienceLandingPath = (typeof AUDIENCE_LANDING_PATHS)[number];

export type AudienceLanding = {
  path: AudienceLandingPath;
  title: string;
  description: string;
  titleKey: MessageKey;
  leadKey: MessageKey;
  overviewKey: MessageKey;
  pointKeys: readonly [MessageKey, MessageKey, MessageKey];
  primaryHref: string;
  primaryKey: MessageKey;
  secondaryHref: string;
  secondaryKey: MessageKey;
  registerHref: string;
  registerHintKey: MessageKey;
  navKey: MessageKey;
  cardKey: MessageKey;
  extra?: "international";
};

export const AUDIENCE_LANDINGS: readonly AudienceLanding[] = [
  {
    path: "/find-a-tradie",
    title: "Find a Tradie",
    description:
      "Find a qualified, licensed, and insured tradie for household repairs, maintenance, and renovations. Register for free or post a job for free on Uber Tradies.",
    titleKey: "findTradieTitle",
    leadKey: "findTradieLead",
    overviewKey: "findTradieOverview",
    pointKeys: ["findTradiePoint1", "findTradiePoint2", "findTradiePoint3"],
    primaryHref: "/tradies",
    primaryKey: "findTradiePrimaryCta",
    secondaryHref: "/jobs/new",
    secondaryKey: "findTradieSecondaryCta",
    registerHref: "/register",
    registerHintKey: "findTradieRegisterHint",
    navKey: "audienceFindTradie",
    cardKey: "audienceFindTradieCard",
  },
  {
    path: "/find-a-contractor",
    title: "Find a Contractor",
    description:
      "Find a contractor for business and commercial projects. Browse listed providers, register for free, or post a commercial job for free on Uber Tradies.",
    titleKey: "findContractorTitle",
    leadKey: "findContractorLead",
    overviewKey: "findContractorOverview",
    pointKeys: ["findContractorPoint1", "findContractorPoint2", "findContractorPoint3"],
    primaryHref: "/tradies",
    primaryKey: "findContractorPrimaryCta",
    secondaryHref: "/jobs/new?intent=quote",
    secondaryKey: "findContractorSecondaryCta",
    registerHref: "/register",
    registerHintKey: "findContractorRegisterHint",
    navKey: "audienceFindContractor",
    cardKey: "audienceFindContractorCard",
  },
  {
    path: "/find-work",
    title: "Find Work",
    description:
      "Find work as a tradesperson or service provider. Register for free, list a lawful skill, and connect with customers on Uber Tradies.",
    titleKey: "findWorkTitle",
    leadKey: "findWorkLead",
    overviewKey: "findWorkOverview",
    pointKeys: ["findWorkPoint1", "findWorkPoint2", "findWorkPoint3"],
    primaryHref: "/register?role=provider",
    primaryKey: "findWorkPrimaryCta",
    secondaryHref: "/jobs",
    secondaryKey: "findWorkSecondaryCta",
    registerHref: "/register?role=provider",
    registerHintKey: "findWorkRegisterHint",
    navKey: "audienceFindWork",
    cardKey: "audienceFindWorkCard",
  },
  {
    path: "/post-a-job",
    title: "Post a Job",
    description:
      "Post a job for free on Uber Tradies. Describe the work, compare quotes from registered providers, and keep job payments between the parties.",
    titleKey: "postAJobTitle",
    leadKey: "postAJobLead",
    overviewKey: "postAJobOverview",
    pointKeys: ["postAJobPoint1", "postAJobPoint2", "postAJobPoint3"],
    primaryHref: "/jobs/new",
    primaryKey: "postAJobPrimaryCta",
    secondaryHref: "/find-a-tradie",
    secondaryKey: "postAJobSecondaryCta",
    registerHref: "/register",
    registerHintKey: "postAJobRegisterHint",
    navKey: "audiencePostJob",
    cardKey: "audiencePostJobCard",
  },
  {
    path: "/register-your-business",
    title: "Register Your Business",
    description:
      "Register your trade business or service for free. List lawful skills, set your regions, and connect with customers on Uber Tradies.",
    titleKey: "registerBusinessTitle",
    leadKey: "registerBusinessLead",
    overviewKey: "registerBusinessOverview",
    pointKeys: ["registerBusinessPoint1", "registerBusinessPoint2", "registerBusinessPoint3"],
    primaryHref: "/register?role=provider",
    primaryKey: "registerBusinessPrimaryCta",
    secondaryHref: "/find-work",
    secondaryKey: "registerBusinessSecondaryCta",
    registerHref: "/register?role=provider",
    registerHintKey: "registerBusinessRegisterHint",
    navKey: "audienceRegisterBusiness",
    cardKey: "audienceRegisterBusinessCard",
  },
  {
    path: "/professional-services",
    title: "Professional Services",
    description:
      "Find or list professional services including architects, engineers, certifiers, designers, and legal or finance partners on Uber Tradies.",
    titleKey: "professionalTitle",
    leadKey: "professionalLead",
    overviewKey: "professionalOverview",
    pointKeys: ["professionalPoint1", "professionalPoint2", "professionalPoint3"],
    primaryHref: "/tradies?trade=architecture-design",
    primaryKey: "professionalPrimaryCta",
    secondaryHref: "/jobs/new?trade=architecture-design",
    secondaryKey: "professionalSecondaryCta",
    registerHref: "/register?role=provider&trade=architecture-design",
    registerHintKey: "professionalRegisterHint",
    navKey: "audienceProfessional",
    cardKey: "audienceProfessionalCard",
  },
  {
    path: "/training-and-skills",
    title: "Training and Skills",
    description:
      "Find training and skills pathways for learners, apprentices, and people upskilling, or register as a training provider on Uber Tradies.",
    titleKey: "trainingTitle",
    leadKey: "trainingLead",
    overviewKey: "trainingOverview",
    pointKeys: ["trainingPoint1", "trainingPoint2", "trainingPoint3"],
    primaryHref: "/tradies?trade=english-teaching",
    primaryKey: "trainingPrimaryCta",
    secondaryHref: "/jobs/new?trade=english-teaching",
    secondaryKey: "trainingSecondaryCta",
    registerHref: "/register?role=provider",
    registerHintKey: "trainingRegisterHint",
    navKey: "audienceTraining",
    cardKey: "audienceTrainingCard",
  },
  {
    path: "/international-marketplace",
    title: "International Marketplace",
    description:
      "Worldwide trades, skills, and services in 24 languages, starting in Australia across NSW, Queensland, and Victoria, with proposed expansion markets labelled clearly.",
    titleKey: "internationalTitle",
    leadKey: "internationalLead",
    overviewKey: "internationalOverview",
    pointKeys: ["internationalPoint1", "internationalPoint2", "internationalPoint3"],
    primaryHref: "/markets",
    primaryKey: "internationalPrimaryCta",
    secondaryHref: "/jobs/new",
    secondaryKey: "internationalSecondaryCta",
    registerHref: "/register",
    registerHintKey: "internationalRegisterHint",
    navKey: "audienceInternational",
    cardKey: "audienceInternationalCard",
    extra: "international",
  },
];

export function audienceLandingByPath(path: string): AudienceLanding | undefined {
  return AUDIENCE_LANDINGS.find((item) => item.path === path);
}

export function audienceLandingMetadata(landing: AudienceLanding) {
  return pageMetadata({
    title: landing.title,
    description: truncateDescription(landing.description, 170),
    path: landing.path,
  });
}

export function audienceLandingJsonLd(landing: AudienceLanding) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationJsonLd(),
      {
        "@type": "WebPage",
        "@id": `${absoluteUrl(landing.path)}#webpage`,
        url: absoluteUrl(landing.path),
        name: `${landing.title} | Uber Tradies`,
        description: landing.description,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en-AU",
        publisher: {
          "@type": "Organization",
          name: OPERATOR.legalName,
        },
      },
      {
        "@type": "Service",
        "@id": `${absoluteUrl(landing.path)}#service`,
        name: landing.title,
        description: landing.description,
        url: absoluteUrl(landing.path),
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed:
          landing.path === "/international-marketplace"
            ? ["Australia", "New South Wales", "Queensland", "Victoria"]
            : ["Australia", "New South Wales", "Queensland", "Victoria"],
        serviceType: landing.title,
        brand: "Uber Tradies",
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: landing.title, path: landing.path },
      ]),
    ],
  };
}
