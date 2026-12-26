import { LIVE_REGIONS, isActiveRegion, marketForRegion } from "./constants";
import { SEO_REGION_LANDINGS } from "./seo-landings";

export const FOUNDING_MEMBER_LIMIT = 100;
export const REFERRAL_BONUS_CREDITS = 10;
export const REFERRAL_AWARD_CAP = 10;
export const REFERRAL_STORAGE_KEY = "ut_referral_code";
export const REFERRAL_CODE_PATTERN = /^[A-Z0-9]{8,32}$/;

export const NSW_LOCATION_SLUGS = ["sydney", "central-coast", "newcastle"] as const;
export type NswLocationSlug = (typeof NSW_LOCATION_SLUGS)[number];

export type NswLocation = {
  slug: NswLocationSlug;
  name: string;
  region: string;
  path: `/locations/${NswLocationSlug}`;
  registerHref: string;
  postJobHref: string;
};

export const NSW_LOCATIONS: readonly NswLocation[] = NSW_LOCATION_SLUGS.map((slug) => {
  const landing = SEO_REGION_LANDINGS.find((item) => item.slug === slug);
  const name = landing?.name ?? slug;
  const region = landing?.jobRegion ?? name;
  return {
    slug,
    name,
    region,
    path: `/locations/${slug}`,
    registerHref: `/register?role=provider&region=${slug}`,
    postJobHref: `/post-job?region=${slug}`,
  };
});

export function isNswLocationSlug(value: string | null | undefined): value is NswLocationSlug {
  return NSW_LOCATION_SLUGS.includes((value ?? "") as NswLocationSlug);
}

export function nswLocationBySlug(value: string | null | undefined): NswLocation | null {
  const slug = (value ?? "").trim().toLowerCase();
  return NSW_LOCATIONS.find((item) => item.slug === slug) ?? null;
}

export function resolveRegionParam(value: string | null | undefined): string {
  const raw = (value ?? "").trim();
  if (!raw) return "";
  const fromSlug = nswLocationBySlug(raw);
  if (fromSlug) return fromSlug.region;
  const landing = SEO_REGION_LANDINGS.find(
    (item) => item.slug === raw.toLowerCase() || item.name.toLowerCase() === raw.toLowerCase(),
  );
  if (landing?.jobRegion) return landing.jobRegion;
  const live = LIVE_REGIONS.find((region) => region.toLowerCase() === raw.toLowerCase());
  if (live) return live;
  if (isActiveRegion(raw) || marketForRegion(raw)) return raw;
  return raw;
}

export function normalizeReferralCode(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 32);
}

export function isReferralCode(value: string): boolean {
  return REFERRAL_CODE_PATTERN.test(value);
}

export function foundingProfilePath(profileId: string, referralCode?: string | null): string {
  const path = `/tradies/${profileId}`;
  const code = normalizeReferralCode(referralCode ?? "");
  return code ? `${path}?ref=${encodeURIComponent(code)}` : path;
}

export function foundingRegisterPath(referralCode?: string | null): string {
  const code = normalizeReferralCode(referralCode ?? "");
  return code ? `/register?role=provider&ref=${encodeURIComponent(code)}` : "/register?role=provider";
}

export function shareProfileUrl(profileId: string, referralCode?: string | null, origin = "https://ubertradies.site"): string {
  return `${origin.replace(/\/$/, "")}${foundingProfilePath(profileId, referralCode)}`;
}

export function isFoundingMember(input: {
  foundingMember?: boolean | null;
  foundingRank?: number | null;
  isSample?: boolean | null;
}): boolean {
  if (input.isSample) return false;
  if (input.foundingMember === true) return true;
  return typeof input.foundingRank === "number" && input.foundingRank > 0 && input.foundingRank <= FOUNDING_MEMBER_LIMIT;
}
