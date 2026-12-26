import { OPERATOR } from "./entity";
import { SITE_URL } from "./seo";

export const GOOGLE_HEADLINE_MAX = 30;
export const GOOGLE_DESCRIPTION_MAX = 90;
export const GOOGLE_SITELINK_MAX = 25;

export type GoogleAdGroup = {
  id: "customer" | "tradie";
  headlines: readonly string[];
  descriptions: readonly string[];
};

export type AdSitelink = {
  text: string;
  path: string;
};

export const GOOGLE_CUSTOMER_ADS: GoogleAdGroup = {
  id: "customer",
  headlines: [
    "Uber Tradies Sydney",
    "Post a Trade Job",
    "Find Local Providers",
    "Central Coast Trades",
    "Newcastle Trade Jobs",
    "Hire Listed Providers",
    "Compare Trade Quotes",
    "Jobs Across Australia",
    "ubertradies.site",
    "Post Work Worldwide",
    "Trades and Professions",
    "Start Your Job Request",
    "Local and Global Work",
    "Need a Tradie Nearby",
    "Customer Trade Market",
  ],
  descriptions: [
    "Post a lawful job at ubertradies.site and compare quotes from listed providers.",
    "Find trades in Sydney, Central Coast, Newcastle, Australia, and worldwide.",
    "Operated by UBERTRADIES PTY LTD. Administration +61 420 112 731.",
    "Paid trade leads and directory fees. Job payments stay with the parties.",
  ],
};

export const GOOGLE_TRADIE_ADS: GoogleAdGroup = {
  id: "tradie",
  headlines: [
    "List Your Trade Skill",
    "Register for Work",
    "Get Paid Job Leads",
    "Advertise Your Trade",
    "Uber Tradies Providers",
    "Join as a Provider",
    "List Labour or Training",
    "Work Leads in Sydney",
    "Provider Sign Up Today",
    "Trades Skills and Jobs",
    "Grow Your Trade Work",
    "Register a Profession",
    "Paid Directory Listing",
    "Quote on Local Jobs",
    "List Work Worldwide",
  ],
  descriptions: [
    "Register a lawful trade, skill, or profession and quote on listed jobs.",
    "Trade leads and directory fees are paid. Buy credits or advertise.",
    "UBERTRADIES PTY LTD. ABN 72 702 459 256. ubertradies.site.",
    "Providers self-declare credentials. Clients verify licences locally.",
  ],
};

export const GOOGLE_SITELINKS: readonly AdSitelink[] = [
  { text: "Post a job", path: "/jobs/new" },
  { text: "Register for work", path: "/register" },
  { text: "Find providers", path: "/tradies" },
  { text: "Sydney trades", path: "/regions/sydney" },
  { text: "Central Coast", path: "/regions/central-coast" },
  { text: "Newcastle trades", path: "/regions/newcastle" },
  { text: "How it works", path: "/how-it-works" },
  { text: "Advertise", path: "/advertise" },
];

export const GOOGLE_KEYWORDS = {
  australia: [
    "plumber sydney",
    "electrician sydney",
    "builder sydney",
    "tradie jobs sydney",
    "hire electrician central coast",
    "plumber newcastle",
    "carpenter central coast",
    "post a trade job australia",
    "find a tradie newcastle",
    "air conditioning sydney",
  ],
  global: [
    "international trade marketplace",
    "cross border trade jobs",
    "hire providers worldwide",
    "list trade skills online",
    "professional services marketplace",
    "post international job request",
  ],
} as const;

export const META_ADS = {
  primaryText: [
    "Need lawful trade, labour, training, or professional work done? Post a job on Uber Tradies and compare quotes from listed providers. Local work in Sydney, the Central Coast, Newcastle, and every region, plus international jobs. ubertradies.site",
    "Have a lawful skill, trade, or profession? Register on Uber Tradies and quote on listed work. Trade leads and directory fees are paid. Operated by UBERTRADIES PTY LTD. Administration +61 420 112 731.",
  ],
  headlines: [
    "Post a job on Uber Tradies",
    "Register your trade today",
    "Local and global work",
    "Sydney to worldwide jobs",
  ],
  descriptions: [
    "Compare listed providers. Job payments stay between the parties.",
    "Paid leads and directory listings. ABN 72 702 459 256.",
    "Customers post work. Providers quote. ubertradies.site.",
  ],
  ctas: ["Learn More", "Sign Up", "Contact Us", "Apply Now"],
} as const;

export const LINKEDIN_ADS = {
  audiences: [
    "Builders and construction firms",
    "Strata managers",
    "Real estate agents",
    "Commercial and facilities professionals",
  ],
  headlines: [
    "A marketplace for listed trade and professional work",
    "Post facilities, strata, and commercial jobs",
    "Find providers for multi-site property work",
  ],
  body: [
    "Uber Tradies is the local and international marketplace for trades, labour, training and professional services, operated by UBERTRADIES PTY LTD (ABN 72 702 459 256). Builders, strata managers, real estate agents, and commercial teams can post lawful work and compare listed providers. Job settlements stay off-platform. https://ubertradies.site — Administration +61 420 112 731, enquiries@ubertradies.org.",
    "Partner with Uber Tradies to point clients, tenants, and project teams to a public marketplace. Providers self-declare credentials. Clients verify licences independently. Platform fees use Stripe Checkout. https://ubertradies.site/advertise",
  ],
  ctas: ["Learn more", "Visit website", "Contact us"],
} as const;

export const SHORT_SCRIPTS = {
  radio15:
    "Need a tradie, or have a lawful skill? Visit ubertradies.site. Post a job or register for work. Administration +61 420 112 731.",
  radio30:
    "Uber Tradies is the local and international marketplace for trades, labour, training and professional services. Post a job or register for work at ubertradies.site. Operated by UBERTRADIES PTY LTD, ABN 72 702 459 256. Administration +61 420 112 731.",
  video15:
    "Need work done, or looking for work? Open ubertradies.site. Post a job or register your skill. Administration +61 420 112 731.",
  video30:
    "Uber Tradies connects customers and providers for lawful local and international work. Post a job or list a trade, labour role, training service, or profession at ubertradies.site. Administration +61 420 112 731.",
} as const;

export const PRINT_ASSETS = {
  posterHeadline: "Find lawful work or list a lawful skill",
  posterScan: "Scan to open Uber Tradies",
  pocketHeadline: "Scan for Uber Tradies",
  site: "ubertradies.site",
  phone: OPERATOR.phone,
  email: OPERATOR.emails.enquiries,
  legalName: OPERATOR.legalName,
  abn: OPERATOR.abn,
  acn: OPERATOR.acn,
  url: SITE_URL,
} as const;

export function allAdCopyStrings(): string[] {
  return [
    ...GOOGLE_CUSTOMER_ADS.headlines,
    ...GOOGLE_CUSTOMER_ADS.descriptions,
    ...GOOGLE_TRADIE_ADS.headlines,
    ...GOOGLE_TRADIE_ADS.descriptions,
    ...GOOGLE_SITELINKS.map((item) => item.text),
    ...GOOGLE_KEYWORDS.australia,
    ...GOOGLE_KEYWORDS.global,
    ...META_ADS.primaryText,
    ...META_ADS.headlines,
    ...META_ADS.descriptions,
    ...META_ADS.ctas,
    ...LINKEDIN_ADS.audiences,
    ...LINKEDIN_ADS.headlines,
    ...LINKEDIN_ADS.body,
    ...LINKEDIN_ADS.ctas,
    SHORT_SCRIPTS.radio15,
    SHORT_SCRIPTS.radio30,
    SHORT_SCRIPTS.video15,
    SHORT_SCRIPTS.video30,
    PRINT_ASSETS.posterHeadline,
    PRINT_ASSETS.posterScan,
    PRINT_ASSETS.pocketHeadline,
    PRINT_ASSETS.legalName,
    PRINT_ASSETS.abn,
    PRINT_ASSETS.phone,
    PRINT_ASSETS.email,
    PRINT_ASSETS.site,
  ];
}

export function googleAdCopyIssues(): string[] {
  const issues: string[] = [];
  for (const group of [GOOGLE_CUSTOMER_ADS, GOOGLE_TRADIE_ADS]) {
    for (const headline of group.headlines) {
      if (headline.length > GOOGLE_HEADLINE_MAX) {
        issues.push(`${group.id} headline too long (${headline.length}): ${headline}`);
      }
    }
    for (const description of group.descriptions) {
      if (description.length > GOOGLE_DESCRIPTION_MAX) {
        issues.push(`${group.id} description too long (${description.length}): ${description}`);
      }
    }
  }
  for (const sitelink of GOOGLE_SITELINKS) {
    if (sitelink.text.length > GOOGLE_SITELINK_MAX) {
      issues.push(`sitelink too long (${sitelink.text.length}): ${sitelink.text}`);
    }
  }
  return issues;
}
