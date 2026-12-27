/* Uber Tradies service worker.
 * Safety: API, auth, Stripe, and authenticated HTML stay network-only.
 * Only the offline fallback and public static assets may be cached.
 */
const CACHE_NAME = "uber-tradies-offline-v1";
const OFFLINE_URL = "/offline";
const PRECACHE_URLS = [
  OFFLINE_URL,
  "/icon-192.png",
  "/icon-512.png",
  "/icon-512-maskable.png",
  "/apple-touch-icon.png",
  "/icon.svg",
];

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
];

const NETWORK_ONLY_MARKERS = ["stripe", "checkout", "webhook", "session", "auth"];

function isNetworkOnlyPath(pathname) {
  const path = String(pathname || "/").split("?")[0] || "/";
  if (NETWORK_ONLY_PREFIXES.some((prefix) => path === prefix || path.startsWith(prefix + "/"))) {
    return true;
  }
  const lower = path.toLowerCase();
  return NETWORK_ONLY_MARKERS.some((marker) => lower.includes(marker));
}

function isStaticAssetPath(pathname) {
  const path = String(pathname || "/").split("?")[0] || "/";
  if (path.startsWith("/_next/static/")) return true;
  if (path.startsWith("/_next/image")) return false;
  return /\.(?:png|svg|jpg|jpeg|gif|webp|ico|woff2?|ttf|otf)$/i.test(path);
}

function isSensitiveRequest(request) {
  if (request.headers.get("authorization")) return true;
  if (request.headers.get("stripe-signature")) return true;
  if (request.headers.get("RSC") === "1") return true;
  if (request.headers.get("Next-Router-State-Tree")) return true;
  if (request.headers.get("Next-Action")) return true;
  return false;
}

function isSafeToCachePath(pathname) {
  const path = String(pathname || "/").split("?")[0] || "/";
  if (path === OFFLINE_URL) return true;
  if (isNetworkOnlyPath(path)) return false;
  return isStaticAssetPath(path);
}

function offlineFallback() {
  return caches.match(OFFLINE_URL).then((cached) => {
    if (cached) return cached;
    return new Response(
      "<!doctype html><html lang=\"en-AU\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Offline | Uber Tradies</title></head><body style=\"font-family:sans-serif;background:#f4efe6;color:#12211c;padding:2rem\"><h1>You are offline</h1><p>Reconnect to continue using Uber Tradies, operated by UBERTRADIES PTY LTD.</p><p><a href=\"/\">Back to home</a></p></body></html>",
      { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
    );
  });
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const path = url.pathname;

  if (isNetworkOnlyPath(path) || isSensitiveRequest(request)) {
    if (request.mode === "navigate") {
      event.respondWith(fetch(request).catch(() => offlineFallback()));
    }
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => offlineFallback()));
    return;
  }

  if (!isSafeToCachePath(path)) return;

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (!response || response.status !== 200 || response.type !== "basic") return response;
        const cacheControl = response.headers.get("Cache-Control") || "";
        if (/no-store|private/i.test(cacheControl)) return response;
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      });
    }),
  );
});
