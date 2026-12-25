import { OPERATOR } from "./entity";
import { seoRegionLanding, seoTradeLanding } from "./seo-landings";
import { specialtyBySlug } from "./specialties";

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = "image/png";
export const OG_TAGLINE = "Local & Global Trades, Skills & Professions";
export const OG_SITE = "ubertradies.site";
export const OG_OPERATOR = OPERATOR.legalName;
export const OG_ABN_LINE = `ABN ${OPERATOR.abn}`;

export type OgCardModel = {
  headline: string;
  kicker: string;
  alt: string;
};

export function homeOgCard(): OgCardModel {
  return {
    headline: "Uber Tradies",
    kicker: "Home",
    alt: `${OG_OPERATOR} — ${OG_TAGLINE}`,
  };
}

export function advertiseOgCard(): OgCardModel {
  return {
    headline: "Advertise Uber Tradies",
    kicker: "Advertise",
    alt: `Advertise ${OG_OPERATOR} — ${OG_TAGLINE}`,
  };
}

export function promoteOgCard(): OgCardModel {
  return {
    headline: "Promote Uber Tradies",
    kicker: "Promote",
    alt: `Promote ${OG_OPERATOR} — ${OG_TAGLINE}`,
  };
}

export function uponOgCard(): OgCardModel {
  return {
    headline: "10% of proceeds to UPON",
    kicker: "Community pledge",
    alt: `10% of Uber Tradies proceeds to UPON — ${OG_OPERATOR}`,
  };
}

export function tradeOgCard(slug: string): OgCardModel | null {
  const landing = seoTradeLanding(slug);
  if (landing) {
    return {
      headline: landing.name,
      kicker: "Trade guide",
      alt: `${landing.name} on ${OG_SITE} — ${OG_TAGLINE}`,
    };
  }
  const specialty = specialtyBySlug(slug);
  if (!specialty) return null;
  return {
    headline: specialty.name,
    kicker: "Trade guide",
    alt: `${specialty.name} on ${OG_SITE} — ${OG_TAGLINE}`,
  };
}

export function regionOgCard(slug: string): OgCardModel | null {
  const landing = seoRegionLanding(slug);
  if (!landing) return null;
  return {
    headline: landing.name,
    kicker: "Region guide",
    alt: `${landing.name} trades on ${OG_SITE} — ${OG_TAGLINE}`,
  };
}

export function ogCardLines(card: OgCardModel): string[] {
  return [OG_OPERATOR, card.headline, OG_TAGLINE, OG_SITE, OG_ABN_LINE];
}
