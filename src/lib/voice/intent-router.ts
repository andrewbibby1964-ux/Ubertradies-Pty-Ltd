import { TRADE_KEYS } from "../i18n/catalog";
import { getDictionary } from "../i18n/dictionaries";
import { LOCALES, localeMeta, type LocaleCode } from "../i18n/locales";
import type { VoiceMessageKey } from "../i18n/voice-en";
import { containsPhrase, foldUtterance } from "./normalize";
import {
  BACK_PHRASES,
  CONTACT_PHRASES,
  FIND_PHRASES,
  HOME_PHRASES,
  HOW_IT_WORKS_PHRASES,
  JOB_ALERT_PHRASES,
  LANGUAGE_NAMES,
  LANGUAGE_SWITCH_CUES,
  LOCATION_ALIASES,
  POST_JOB_PHRASES,
  PRICING_PHRASES,
  RECOMMENDATION_PHRASES,
  REGISTER_CUSTOMER_PHRASES,
  REGISTER_GENERIC_PHRASES,
  REGISTER_TRADIE_PHRASES,
  TRADE_ALIASES,
} from "./phrases";

export const VOICE_ENQUIRIES = {
  name: "Administration",
  phone: "+61 420 112 731",
  email: "enquiries@ubertradies.org",
  help: "help@ubertradies.org",
  support: "support@ubertradies.org",
  operations: "operations@ubertradies.org",
  admin: "admin@ubertradies.org",
  backup: "andybibby@ubertradies.org",
} as const;

export type VoiceDestinationId =
  | "find"
  | "postJob"
  | "registerTradie"
  | "registerCustomer"
  | "jobAlerts"
  | "pricing"
  | "howItWorks"
  | "recommendations"
  | "contact"
  | "home"
  | "back";

export type VoiceSuggestion = {
  destination: VoiceDestinationId;
  href: string;
  labelKey: VoiceMessageKey;
};

export type VoiceRouteResult =
  | {
      kind: "navigate";
      destination: VoiceDestinationId;
      href: string;
      trade?: string;
      location?: string;
      spokenKey: VoiceMessageKey;
      spokenVars?: Record<string, string>;
    }
  | {
      kind: "language";
      locale: LocaleCode;
      spokenKey: "voiceSpeakLanguage";
      spokenVars: { language: string };
    }
  | {
      kind: "back";
      spokenKey: "voiceSpeakBack";
    }
  | {
      kind: "contact";
      href: string;
      spokenKey: "voiceSpeakContactDetails";
      spokenVars: {
        email: string;
        phone: string;
        help: string;
        support: string;
        operations: string;
        admin: string;
        backup: string;
      };
    }
  | {
      kind: "unclear";
      suggestions: VoiceSuggestion[];
      spokenKey: "voiceSpeakUnclear";
    };

export const VOICE_EXAMPLE_SUGGESTIONS: VoiceSuggestion[] = [
  { destination: "find", href: "/tradies", labelKey: "voiceChipFindTradie" },
  { destination: "postJob", href: "/jobs/new", labelKey: "voiceChipPostJob" },
  { destination: "registerTradie", href: "/register?role=provider", labelKey: "voiceChipRegisterTradie" },
  { destination: "jobAlerts", href: "/tradie/profile#job-alerts", labelKey: "voiceChipJobAlerts" },
  { destination: "pricing", href: "/payments", labelKey: "voiceChipPricing" },
  { destination: "howItWorks", href: "/how-it-works", labelKey: "voiceChipHowItWorks" },
];

const DESTINATION_HREF: Record<VoiceDestinationId, string> = {
  find: "/tradies",
  postJob: "/jobs/new",
  registerTradie: "/register?role=provider",
  registerCustomer: "/register?role=customer",
  jobAlerts: "/tradie/profile#job-alerts",
  pricing: "/payments",
  howItWorks: "/how-it-works",
  recommendations: "/recommendations",
  contact: "/secretary",
  home: "/",
  back: "/",
};

const DESTINATION_LABEL: Record<VoiceDestinationId, VoiceMessageKey> = {
  find: "voiceChipFindTradie",
  postJob: "voiceChipPostJob",
  registerTradie: "voiceChipRegisterTradie",
  registerCustomer: "voiceChipRegisterTradie",
  jobAlerts: "voiceChipJobAlerts",
  pricing: "voiceChipPricing",
  howItWorks: "voiceChipHowItWorks",
  recommendations: "voiceChipHowItWorks",
  contact: "voiceChipHowItWorks",
  home: "voiceChipHowItWorks",
  back: "voiceChipHowItWorks",
};

function longestMatch(haystack: string, phrases: readonly string[]): string | null {
  let best: string | null = null;
  for (const phrase of phrases) {
    if (!containsPhrase(haystack, phrase)) continue;
    if (!best || foldUtterance(phrase).length > foldUtterance(best).length) best = phrase;
  }
  return best;
}

function scorePhrases(haystack: string, phrases: readonly string[]): number {
  let score = 0;
  for (const phrase of phrases) {
    if (!containsPhrase(haystack, phrase)) continue;
    score += Math.max(4, foldUtterance(phrase).length);
  }
  return score;
}

export function extractTrade(utterance: string): string | undefined {
  const haystack = foldUtterance(utterance);
  let bestSlug: string | undefined;
  let bestLength = 0;
  for (const [slug, aliases] of Object.entries(TRADE_ALIASES)) {
    for (const alias of aliases) {
      if (!containsPhrase(haystack, alias)) continue;
      const length = foldUtterance(alias).length;
      if (length > bestLength) {
        bestSlug = slug;
        bestLength = length;
      }
    }
  }
  return bestSlug;
}

export function extractLocation(utterance: string): string | undefined {
  const haystack = foldUtterance(utterance);
  let bestRegion: string | undefined;
  let bestLength = 0;
  for (const [region, aliases] of Object.entries(LOCATION_ALIASES)) {
    const names = [region, ...aliases];
    for (const alias of names) {
      if (!containsPhrase(haystack, alias)) continue;
      const length = foldUtterance(alias).length;
      if (length > bestLength) {
        bestRegion = region;
        bestLength = length;
      }
    }
  }
  return bestRegion;
}

export function detectLanguageSwitch(utterance: string): LocaleCode | null {
  const haystack = foldUtterance(utterance);
  if (!haystack) return null;

  const matchedLocales: { locale: LocaleCode; length: number }[] = [];
  for (const locale of LOCALES) {
    for (const name of LANGUAGE_NAMES[locale.code]) {
      if (!containsPhrase(haystack, name)) continue;
      matchedLocales.push({ locale: locale.code, length: foldUtterance(name).length });
    }
  }
  if (matchedLocales.length === 0) return null;
  matchedLocales.sort((a, b) => b.length - a.length);
  const locale = matchedLocales[0]?.locale;
  if (!locale) return null;

  const hasCue = LANGUAGE_SWITCH_CUES.some((cue) => containsPhrase(haystack, cue));
  const languageOnly = LANGUAGE_NAMES[locale].some((name) => haystack === foldUtterance(name));
  const shortSwitch =
    haystack.split(" ").length <= 5 &&
    LANGUAGE_NAMES[locale].some((name) => containsPhrase(haystack, name)) &&
    /^(switch|change|speak|use|cambiar|cambia|parler|sprich|passa|falar|mudar|spreek|konus|تحدث|बोल|说|說|話|말해|noi|bicara|พูด|говори|ongea|דבר|بول)/u.test(
      haystack,
    );

  if (hasCue || languageOnly || shortSwitch) return locale;
  return null;
}

function tradeLabel(slug: string, locale: LocaleCode): string {
  const key = TRADE_KEYS[slug];
  if (!key) return slug;
  return getDictionary(locale)[key] ?? slug;
}

export function localizeVoiceResult(
  result: VoiceRouteResult,
  locale: LocaleCode,
): { spokenKey: VoiceMessageKey; spokenVars?: Record<string, string> } {
  if (result.kind === "navigate" && result.destination === "find") {
    return findSpoken(result.trade, result.location, locale);
  }
  if (result.kind === "language") {
    return {
      spokenKey: "voiceSpeakLanguage",
      spokenVars: { language: localeMeta(result.locale).label },
    };
  }
  if ("spokenVars" in result) {
    return { spokenKey: result.spokenKey, spokenVars: result.spokenVars };
  }
  return { spokenKey: result.spokenKey };
}

function findHref(trade?: string, location?: string): string {
  const params = new URLSearchParams();
  if (trade) params.set("trade", trade);
  if (location) params.set("region", location);
  const query = params.toString();
  return query ? `/tradies?${query}` : "/tradies";
}

function findSpoken(
  trade: string | undefined,
  location: string | undefined,
  locale: LocaleCode,
): { spokenKey: VoiceMessageKey; spokenVars?: Record<string, string> } {
  if (trade && location) {
    return {
      spokenKey: "voiceSpeakFindTradeLocation",
      spokenVars: { trade: tradeLabel(trade, locale), location },
    };
  }
  if (trade) {
    return { spokenKey: "voiceSpeakFindTrade", spokenVars: { trade: tradeLabel(trade, locale) } };
  }
  if (location) {
    return { spokenKey: "voiceSpeakFindLocation", spokenVars: { location } };
  }
  return { spokenKey: "voiceSpeakFind" };
}

function unclear(scores: { destination: VoiceDestinationId; score: number }[]): VoiceRouteResult {
  const ranked = scores
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((item) => ({
      destination: item.destination,
      href: DESTINATION_HREF[item.destination],
      labelKey: DESTINATION_LABEL[item.destination],
    }));
  const suggestions = ranked.length > 0 ? ranked : VOICE_EXAMPLE_SUGGESTIONS;
  return { kind: "unclear", suggestions, spokenKey: "voiceSpeakUnclear" };
}

export function routeVoiceDestination(destination: VoiceDestinationId): VoiceRouteResult {
  switch (destination) {
    case "find":
      return { kind: "navigate", destination, href: "/tradies", spokenKey: "voiceSpeakFind" };
    case "postJob":
      return { kind: "navigate", destination, href: "/jobs/new", spokenKey: "voiceSpeakPostJob" };
    case "registerTradie":
      return {
        kind: "navigate",
        destination,
        href: "/register?role=provider",
        spokenKey: "voiceSpeakRegisterTradie",
      };
    case "registerCustomer":
      return {
        kind: "navigate",
        destination,
        href: "/register?role=customer",
        spokenKey: "voiceSpeakRegisterCustomer",
      };
    case "jobAlerts":
      return {
        kind: "navigate",
        destination,
        href: "/tradie/profile#job-alerts",
        spokenKey: "voiceSpeakJobAlerts",
      };
    case "pricing":
      return { kind: "navigate", destination, href: "/payments", spokenKey: "voiceSpeakPricing" };
    case "howItWorks":
      return { kind: "navigate", destination, href: "/how-it-works", spokenKey: "voiceSpeakHowItWorks" };
    case "recommendations":
      return { kind: "navigate", destination, href: "/recommendations", spokenKey: "voiceSpeakRecommendations" };
    case "contact":
      return {
        kind: "contact",
        href: "/secretary",
        spokenKey: "voiceSpeakContactDetails",
        spokenVars: {
          email: VOICE_ENQUIRIES.email,
          phone: VOICE_ENQUIRIES.phone,
          help: VOICE_ENQUIRIES.help,
          support: VOICE_ENQUIRIES.support,
          operations: VOICE_ENQUIRIES.operations,
          admin: VOICE_ENQUIRIES.admin,
          backup: VOICE_ENQUIRIES.backup,
        },
      };
    case "home":
      return { kind: "navigate", destination, href: "/", spokenKey: "voiceSpeakHome" };
    case "back":
      return { kind: "back", spokenKey: "voiceSpeakBack" };
    default: {
      const exhaustive: never = destination;
      return exhaustive;
    }
  }
}

export function routeVoiceCommand(utterance: string, locale: LocaleCode = "en"): VoiceRouteResult {
  const haystack = foldUtterance(utterance);
  if (!haystack) return unclear([]);

  const switched = detectLanguageSwitch(utterance);
  if (switched) {
    return {
      kind: "language",
      locale: switched,
      spokenKey: "voiceSpeakLanguage",
      spokenVars: { language: localeMeta(switched).label },
    };
  }

  if (longestMatch(haystack, BACK_PHRASES) && haystack.split(" ").length <= 4) {
    return { kind: "back", spokenKey: "voiceSpeakBack" };
  }
  if (longestMatch(haystack, HOME_PHRASES) && haystack.split(" ").length <= 5) {
    return { kind: "navigate", destination: "home", href: "/", spokenKey: "voiceSpeakHome" };
  }

  const trade = extractTrade(utterance);
  const location = extractLocation(utterance);

  const scores: { destination: VoiceDestinationId; score: number }[] = [
    { destination: "postJob", score: scorePhrases(haystack, POST_JOB_PHRASES) },
    { destination: "registerCustomer", score: scorePhrases(haystack, REGISTER_CUSTOMER_PHRASES) },
    { destination: "registerTradie", score: scorePhrases(haystack, REGISTER_TRADIE_PHRASES) },
    { destination: "jobAlerts", score: scorePhrases(haystack, JOB_ALERT_PHRASES) },
    { destination: "pricing", score: scorePhrases(haystack, PRICING_PHRASES) },
    { destination: "howItWorks", score: scorePhrases(haystack, HOW_IT_WORKS_PHRASES) },
    { destination: "recommendations", score: scorePhrases(haystack, RECOMMENDATION_PHRASES) },
    { destination: "contact", score: scorePhrases(haystack, CONTACT_PHRASES) },
    {
      destination: "find",
      score:
        scorePhrases(haystack, FIND_PHRASES) +
        (trade ? 12 : 0) +
        (location && (trade || scorePhrases(haystack, FIND_PHRASES) > 0) ? 8 : 0),
    },
  ];

  const registerGeneric = scorePhrases(haystack, REGISTER_GENERIC_PHRASES);
  if (registerGeneric > 0) {
    const customer = scores.find((item) => item.destination === "registerCustomer");
    const tradie = scores.find((item) => item.destination === "registerTradie");
    if (customer && customer.score === 0 && tradie && tradie.score === 0) {
      tradie.score = registerGeneric;
    }
  }

  scores.sort((a, b) => b.score - a.score);
  const best = scores[0];
  const second = scores[1];
  if (!best || best.score < 4) {
    if (trade || location) {
      const spoken = findSpoken(trade, location, locale);
      return {
        kind: "navigate",
        destination: "find",
        href: findHref(trade, location),
        trade,
        location,
        ...spoken,
      };
    }
    return unclear(scores);
  }

  if (second && second.score >= best.score && second.destination !== best.destination) {
    return unclear(scores);
  }

  if (best.destination === "find") {
    const spoken = findSpoken(trade, location, locale);
    return {
      kind: "navigate",
      destination: "find",
      href: findHref(trade, location),
      trade,
      location,
      ...spoken,
    };
  }

  if (best.destination === "contact") {
    return routeVoiceDestination("contact");
  }
  if (best.destination === "back") {
    return { kind: "back", spokenKey: "voiceSpeakBack" };
  }

  const spokenKeyByDestination: Record<
    Exclude<VoiceDestinationId, "find" | "contact" | "back">,
    VoiceMessageKey
  > = {
    postJob: "voiceSpeakPostJob",
    registerTradie: "voiceSpeakRegisterTradie",
    registerCustomer: "voiceSpeakRegisterCustomer",
    jobAlerts: "voiceSpeakJobAlerts",
    pricing: "voiceSpeakPricing",
    howItWorks: "voiceSpeakHowItWorks",
    recommendations: "voiceSpeakRecommendations",
    home: "voiceSpeakHome",
  };

  return {
    kind: "navigate",
    destination: best.destination,
    href: DESTINATION_HREF[best.destination],
    spokenKey: spokenKeyByDestination[best.destination],
  };
}
