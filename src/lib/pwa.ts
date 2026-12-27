export const PWA_CACHE_NAME = "uber-tradies-offline-v1";
export const PWA_OFFLINE_PATH = "/offline";
export const PWA_INSTALL_DISMISS_KEY = "ut_pwa_install_dismissed";
export const PWA_SW_PATH = "/sw.js";

export const PWA_PRECACHE_PATHS = [
  PWA_OFFLINE_PATH,
  "/icon-192.png",
  "/icon-512.png",
  "/icon-512-maskable.png",
  "/apple-touch-icon.png",
  "/icon.svg",
] as const;

const NETWORK_ONLY_PREFIXES = [
  "/api",
  "/login",
  "/register",
  "/dashboard",
  "/admin",
  "/tradie",
  "/customer",
  "/clients",
  "/secretary",
  "/payments",
  "/credits",
  "/pricing",
] as const;

const NETWORK_ONLY_MARKERS = ["stripe", "checkout", "webhook", "session", "auth"] as const;

export function isNetworkOnlyPath(pathname: string): boolean {
  const path = pathname.split("?")[0] || "/";
  if (NETWORK_ONLY_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return true;
  }
  const lower = path.toLowerCase();
  return NETWORK_ONLY_MARKERS.some((marker) => lower.includes(marker));
}

export function isStaticAssetPath(pathname: string): boolean {
  const path = pathname.split("?")[0] || "/";
  if (path.startsWith("/_next/static/")) return true;
  if (path.startsWith("/_next/image")) return false;
  return /\.(?:png|svg|jpg|jpeg|gif|webp|ico|woff2?|ttf|otf)$/i.test(path);
}

export function isSafeToCachePath(pathname: string): boolean {
  const path = pathname.split("?")[0] || "/";
  if (path === PWA_OFFLINE_PATH) return true;
  if (isNetworkOnlyPath(path)) return false;
  return isStaticAssetPath(path);
}
