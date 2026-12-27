import { BRAND } from "@/constants/brand";

export const SITE_URL = BRAND.siteUrl;

export const MARKETPLACE_PATHS = {
  home: "/",
  postJob: "/jobs/new",
  findServices: "/tradies",
  readiness: "/readiness",
  login: "/login",
  register: "/register",
  dashboard: "/dashboard",
  tradiePortal: "/tradie/jobs",
  tradieProfile: "/tradie/profile",
  credits: "/credits",
  faq: "/faq",
  privacy: "/privacy",
  terms: "/terms",
  contact: "/contact",
} as const;

export function sitePath(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function appDeepLink(path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${BRAND.scheme}:/${clean}`;
}
