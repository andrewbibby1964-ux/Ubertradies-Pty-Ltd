import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { describe, it } from "node:test";
import vm from "node:vm";
import { LOCALES } from "./i18n/locales.ts";
import { en, getDictionary } from "./i18n/dictionaries.ts";
import {
  PWA_CACHE_NAME,
  PWA_INSTALL_DISMISS_KEY,
  PWA_OFFLINE_PATH,
  PWA_PRECACHE_PATHS,
  PWA_SW_PATH,
  isNetworkOnlyPath,
  isSafeToCachePath,
  isStaticAssetPath,
} from "./pwa.ts";

const swSource = readFileSync(new URL("../../public/sw.js", import.meta.url), "utf8");
const manifestSource = readFileSync(new URL("../app/manifest.ts", import.meta.url), "utf8");
const layoutSource = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const offlineSource = readFileSync(new URL("../app/offline/page.tsx", import.meta.url), "utf8");
const installSource = readFileSync(new URL("../components/InstallApp.tsx", import.meta.url), "utf8");
const registerSource = readFileSync(new URL("../components/ServiceWorkerRegister.tsx", import.meta.url), "utf8");
const homeSource = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const nextConfigSource = readFileSync(new URL("../../next.config.ts", import.meta.url), "utf8");

function pngSize(file: string) {
  const bytes = readFileSync(new URL(file, import.meta.url));
  assert.equal(bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), true, file);
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

type FakeRequest = {
  url: string;
  method: string;
  mode?: string;
  headers: { get: (name: string) => string | null };
};

function createRequest(path: string, init: { method?: string; mode?: string; headers?: Record<string, string> } = {}): FakeRequest {
  const headers = init.headers ?? {};
  return {
    url: `https://ubertradies.site${path}`,
    method: init.method ?? "GET",
    mode: init.mode,
    headers: {
      get(name: string) {
        return headers[name] ?? headers[name.toLowerCase()] ?? null;
      },
    },
  };
}

async function loadServiceWorker(fetchImpl: (request: FakeRequest) => Promise<{ status: number; type: string; headers: { get: (name: string) => string | null }; clone: () => unknown }>) {
  const listeners = new Map<string, (event: Record<string, unknown>) => void>();
  const stored = new Map<string, unknown>();
  const cache = {
    addAll: async (urls: string[]) => {
      for (const url of urls) stored.set(url, { cached: url });
    },
    put: async (request: FakeRequest | string, response: unknown) => {
      stored.set(typeof request === "string" ? request : new URL(request.url).pathname, response);
    },
    match: async (request: FakeRequest | string) => {
      const key = typeof request === "string" ? request : new URL(request.url).pathname;
      return stored.get(key);
    },
  };
  const context = {
    URL,
    Response,
    Promise,
    caches: {
      open: async () => cache,
      keys: async () => [PWA_CACHE_NAME, "old-cache"],
      delete: async (key: string) => key !== PWA_CACHE_NAME,
      match: async (request: FakeRequest | string) => cache.match(request),
    },
    fetch: fetchImpl,
    self: {
      location: { origin: "https://ubertradies.site" },
      skipWaiting: async () => undefined,
      clients: { claim: async () => undefined },
      addEventListener(type: string, handler: (event: Record<string, unknown>) => void) {
        listeners.set(type, handler);
      },
    },
  };
  vm.runInNewContext(swSource, context);
  return { listeners, stored, cache };
}

describe("Installable PWA", () => {
  it("publishes a branded standalone manifest and correctly sized PNG icons", () => {
    assert.match(manifestSource, /name: "Uber Tradies"/);
    assert.match(manifestSource, /short_name: "Uber Tradies"/);
    assert.match(manifestSource, /start_url: "\/"/);
    assert.match(manifestSource, /display: "standalone"/);
    assert.match(manifestSource, /theme_color: "#1b5e45"/);
    assert.match(manifestSource, /background_color: "#f4efe6"/);
    assert.match(manifestSource, /icon-192\.png/);
    assert.match(manifestSource, /icon-512\.png/);
    assert.match(manifestSource, /icon-512-maskable\.png/);
    assert.match(manifestSource, /purpose: "maskable"/);
    assert.deepEqual(pngSize("../../public/icon-192.png"), { width: 192, height: 192 });
    assert.deepEqual(pngSize("../../public/icon-512.png"), { width: 512, height: 512 });
    assert.deepEqual(pngSize("../../public/icon-512-maskable.png"), { width: 512, height: 512 });
    assert.deepEqual(pngSize("../../public/apple-touch-icon.png"), { width: 180, height: 180 });
    for (const file of [
      "../../public/icon-192.png",
      "../../public/icon-512.png",
      "../../public/icon-512-maskable.png",
      "../../public/apple-touch-icon.png",
    ]) {
      assert.equal(existsSync(new URL(file, import.meta.url)), true, file);
      assert.equal(statSync(new URL(file, import.meta.url)).size > 500, true, file);
    }
    assert.match(layoutSource, /appleWebApp: \{ capable: true, title: SITE_NAME, statusBarStyle: "default" \}/);
    assert.match(layoutSource, /themeColor: "#1b5e45"/);
    assert.match(layoutSource, /apple-touch-icon\.png/);
    assert.match(layoutSource, /ServiceWorkerRegister/);
  });

  it("keeps API, auth, Stripe, and private pages network-only", () => {
    for (const path of [
      "/api/health",
      "/api/stripe/webhook",
      "/api/credits/checkout",
      "/api/payments/confirm",
      "/login",
      "/register",
      "/dashboard",
      "/admin",
      "/tradie/jobs",
      "/tradie/profile",
      "/customer/profile",
      "/payments",
      "/credits",
    ]) {
      assert.equal(isNetworkOnlyPath(path), true, path);
      assert.equal(isSafeToCachePath(path), false, path);
    }
    assert.equal(isNetworkOnlyPath("/tradies"), false);
    assert.equal(isStaticAssetPath("/_next/static/chunks/app.js"), true);
    assert.equal(isSafeToCachePath("/offline"), true);
    assert.equal(isSafeToCachePath("/"), false);
    assert.equal(isSafeToCachePath("/dashboard"), false);
    assert.match(swSource, /\/api/);
    assert.match(swSource, /stripe/);
    assert.match(swSource, /webhook/);
    assert.match(swSource, /checkout/);
    assert.match(swSource, /\/login/);
    assert.match(swSource, /\/dashboard/);
    assert.match(swSource, /\/tradie/);
    assert.match(swSource, /\/customer/);
    assert.match(swSource, /network-only/);
    assert.doesNotMatch(swSource, /cache\.put\([^)]*\/api/);
    assert.match(nextConfigSource, /source: "\/sw\.js"/);
    assert.match(nextConfigSource, /Service-Worker-Allowed/);
  });

  it("serves the offline fallback and never caches sensitive navigations", async () => {
    const fetched: string[] = [];
    const { listeners, stored } = await loadServiceWorker(async (request) => {
      fetched.push(new URL(request.url).pathname);
      if (new URL(request.url).pathname === "/offline") {
        return {
          status: 200,
          type: "basic",
          headers: { get: () => "public" },
          clone() {
            return this;
          },
        };
      }
      throw new Error("offline");
    });

    const install = listeners.get("install");
    assert.equal(typeof install, "function");
    let installWork: Promise<unknown> | undefined;
    install?.({
      waitUntil(promise: Promise<unknown>) {
        installWork = promise;
      },
    });
    await installWork;
    for (const path of PWA_PRECACHE_PATHS) {
      assert.equal(stored.has(path), true, path);
    }

    const fetchHandler = listeners.get("fetch");
    assert.equal(typeof fetchHandler, "function");

    async function navigate(path: string) {
      let responded: Promise<unknown> | undefined;
      fetchHandler?.({
        request: createRequest(path, { mode: "navigate" }),
        respondWith(promise: Promise<unknown>) {
          responded = promise;
        },
      });
      return responded;
    }

    const home = await navigate("/");
    assert.deepEqual(await home, { cached: "/offline" });

    const api = await navigate("/api/health");
    assert.deepEqual(await api, { cached: "/offline" });
    assert.equal(stored.has("/api/health"), false);
    assert.equal(stored.has("/"), false);

    let intercepted = false;
    fetchHandler?.({
      request: createRequest("/api/jobs", { method: "POST" }),
      respondWith() {
        intercepted = true;
      },
    });
    assert.equal(intercepted, false);

    fetchHandler?.({
      request: createRequest("/dashboard", {
        mode: "navigate",
        headers: { authorization: "Bearer secret" },
      }),
      respondWith(promise: Promise<unknown>) {
        intercepted = true;
        void promise;
      },
    });
    assert.equal(stored.has("/dashboard"), false);
    assert.equal(PWA_OFFLINE_PATH, "/offline");
    assert.equal(PWA_SW_PATH, "/sw.js");
  });

  it("ships a friendly offline page and a dismissible localized install prompt", () => {
    assert.match(offlineSource, /offlineTitle/);
    assert.match(offlineSource, /offlineLead/);
    assert.match(offlineSource, /UBERTRADIES PTY LTD|OPERATOR\.legalName/);
    assert.match(offlineSource, /robots: \{ index: false, follow: false \}/);
    assert.match(registerSource, /serviceWorker\.register/);
    assert.match(registerSource, /PWA_SW_PATH/);
    assert.match(installSource, /beforeinstallprompt/);
    assert.match(installSource, /Add to Home Screen|installAppIosHint/);
    assert.match(installSource, /localStorage/);
    assert.match(installSource, /PWA_INSTALL_DISMISS_KEY/);
    assert.match(installSource, /display-mode: standalone/);
    assert.equal(PWA_INSTALL_DISMISS_KEY, "ut_pwa_install_dismissed");
    assert.equal(LOCALES.length, 24);
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of [
        "installApp",
        "installAppTitle",
        "installAppIosHint",
        "installAppAndroidHint",
        "installAppDismiss",
        "offlineTitle",
        "offlineLead",
        "offlineRetry",
        "offlineHome",
      ] as const) {
        assert.equal(typeof dictionary[key], "string");
        assert.ok(dictionary[key].length > 0, `${locale.code} ${key}`);
      }
      if (locale.code !== "en") {
        assert.notEqual(dictionary.installAppTitle, en.installAppTitle, locale.code);
        assert.notEqual(dictionary.offlineTitle, en.offlineTitle, locale.code);
        assert.notEqual(dictionary.installAppIosHint, en.installAppIosHint, locale.code);
      }
    }
  });

  it("keeps the public homepage free of tradie pricing, jobs lists, and zero counters", () => {
    assert.doesNotMatch(homeSource, /Your Jobs|yourJobs|OpenJobsBoard/);
    assert.doesNotMatch(homeSource, /0 verified live/);
    assert.doesNotMatch(homeSource, /<PricingChoice/);
    assert.match(homeSource, /tradieViewer \? <TradieHomePricing \/> : null/);
    assert.doesNotMatch(homeSource, /DEMO_JOBS|SEEDED_DEMO_JOBS|listDemoTradies/);
  });
});
