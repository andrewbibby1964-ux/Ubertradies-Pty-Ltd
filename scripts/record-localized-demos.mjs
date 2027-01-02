import { chromium } from "playwright";
import { existsSync } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { DEMO_CAPTIONS } from "./demo-captions.mjs";

const LOCALES = Object.keys(DEMO_CAPTIONS);
const only = process.argv[2];
const locales = only ? only.split(",") : LOCALES;
const outRoot = "/tmp/uber-localized-demos";

async function caption(page, text) {
  await page.evaluate((captionText) => {
    window.__demoCaption = captionText;
    let el = document.getElementById("demo-caption");
    if (!el) {
      el = document.createElement("div");
      el.id = "demo-caption";
      el.style.cssText =
        "position:fixed;left:24px;right:24px;bottom:72px;z-index:99999;background:rgba(20,40,32,.92);color:#fff;padding:14px 18px;border-radius:14px;font:600 22px/1.35 'Noto Sans','Noto Sans Arabic','Noto Sans Devanagari','Noto Sans Thai','Noto Sans Hebrew','WenQuanYi Micro Hei','Droid Sans Fallback',sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)";
      document.body.appendChild(el);
    }
    el.textContent = captionText;
  }, text);
}

async function pause(page, ms = 1300) {
  await page.waitForTimeout(ms);
}

async function setLocale(page, locale) {
  await page.context().addCookies([
    { name: "ut_locale", value: locale, url: "http://127.0.0.1:3000" },
  ]);
  await page.addInitScript((value) => {
    try {
      window.localStorage.setItem("ut_locale", value);
    } catch {
      // Ignore storage failures in the recording browser.
    }
    document.cookie = `ut_locale=${encodeURIComponent(value)}; path=/`;
    const hideDevOverlay = () => {
      if (document.getElementById("hide-next-overlay")) return;
      const style = document.createElement("style");
      style.id = "hide-next-overlay";
      style.textContent = "nextjs-portal{display:none!important}";
      document.documentElement.appendChild(style);
    };
    const ensureCaption = () => {
      hideDevOverlay();
      const text = window.__demoCaption;
      if (!text || !document.body) return;
      let el = document.getElementById("demo-caption");
      if (!el) {
        el = document.createElement("div");
        el.id = "demo-caption";
        el.style.cssText =
          "position:fixed;left:24px;right:24px;bottom:72px;z-index:99999;background:rgba(20,40,32,.92);color:#fff;padding:14px 18px;border-radius:14px;font:600 22px/1.35 'Noto Sans','Noto Sans Arabic','Noto Sans Devanagari','Noto Sans Thai','Noto Sans Hebrew','WenQuanYi Micro Hei','Droid Sans Fallback',sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)";
        document.body.appendChild(el);
      }
      if (el.textContent !== text) el.textContent = text;
    };
    const start = () => {
      ensureCaption();
      new MutationObserver(ensureCaption).observe(document.documentElement, { childList: true, subtree: true });
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  }, locale);
}

async function demoLogin(page, role) {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const status = await page.evaluate(async (demoRole) => {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role: demoRole }),
      });
      return res.status;
    }, role);
    if (status === 200) return;
    if (status !== 429) throw new Error(`Demo login failed with ${status}`);
    await page.waitForTimeout(30000);
  }
  throw new Error("Demo login stayed rate limited");
}

async function goto(page, url) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForTimeout(400);
      return;
    } catch (error) {
      if (attempt === 3) throw error;
      await page.waitForTimeout(1500 * (attempt + 1));
    }
  }
}

async function record(locale, name, run) {
  const dir = `${outRoot}/${locale}/${name}`;
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    recordVideo: { dir, size: { width: 1280, height: 800 } },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  await setLocale(page, locale);
  await run(page, { ...DEMO_CAPTIONS.en, ...DEMO_CAPTIONS[locale] });
  const video = page.video();
  await context.close();
  await browser.close();
  return video.path();
}

function convert(webm, destBase) {
  spawnSync("ffmpeg", ["-y", "-i", webm, "-vf", "scale=1280:800", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", `${destBase}.mp4`], {
    stdio: "ignore",
  });
  spawnSync("ffmpeg", ["-y", "-i", webm, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "36", "-an", `${destBase}.webm`], {
    stdio: "ignore",
  });
  spawnSync("ffmpeg", ["-y", "-ss", "6", "-i", `${destBase}.mp4`, "-frames:v", "1", "-q:v", "3", `${destBase}.jpg`], {
    stdio: "ignore",
  });
}

async function recordLocale(locale) {
  const destDir = `/agent/repos/Ubertradies-Pty-Ltd/public/demos/${locale}`;
  await mkdir(destDir, { recursive: true });

  const homeowners = await record(locale, "homeowners", async (page, copy) => {
    await goto(page, "http://127.0.0.1:3000/");
    await page.locator("#starting-gate").scrollIntoViewIfNeeded();
    await caption(page, copy.gateStart);
    await pause(page);
    await goto(page, "http://127.0.0.1:3000/tradies");
    await caption(page, copy.customersBrowse);
    await pause(page);
    await page.locator('a[href^="/tradies/"]').first().click();
    await page.waitForTimeout(600);
    await caption(page, copy.customersListing);
    await pause(page, 1400);
    await demoLogin(page, "customer");
    await goto(page, "http://127.0.0.1:3000/customer/profile");
    await caption(page, copy.customersProfile);
    const bio = page.locator("textarea[name='bio']");
    if (await bio.count()) await bio.fill("Homeowner looking for licensed local work.");
    await pause(page);
    await goto(page, "http://127.0.0.1:3000/jobs/new");
    await caption(page, copy.customersPost);
    const title = page.locator("input[name='title']");
    if (await title.count()) await title.fill("Switchboard upgrade");
    await pause(page, 1400);
  });
  convert(homeowners, `${destDir}/homeowners`);

  const business = await record(locale, "business", async (page, copy) => {
    await goto(page, "http://127.0.0.1:3000/");
    await page.locator("#starting-gate").scrollIntoViewIfNeeded();
    await caption(page, copy.gateStart);
    await pause(page);
    await demoLogin(page, "customer");
    await goto(page, "http://127.0.0.1:3000/jobs/new?listing=tender");
    await caption(page, copy.businessTender);
    await pause(page, 1600);
    await goto(page, "http://127.0.0.1:3000/tradies?trade=building-construction");
    await caption(page, copy.customersBrowse);
    await pause(page, 1400);
  });
  convert(business, `${destDir}/business-government`);

  const workers = await record(locale, "workers", async (page, copy) => {
    await goto(page, "http://127.0.0.1:3000/");
    await demoLogin(page, "tradie");
    await caption(page, copy.tradiesStart);
    await pause(page);
    await goto(page, "http://127.0.0.1:3000/tradie/jobs");
    await caption(page, copy.tradiesJobs);
    await pause(page, 1400);
    await goto(page, "http://127.0.0.1:3000/tradie/profile");
    await caption(page, copy.tradiesProfile);
    await pause(page);
    const alerts = page.locator("select[name='jobAlertChannel']");
    if (await alerts.count()) await alerts.scrollIntoViewIfNeeded();
    await caption(page, copy.tradiesAlerts);
    await pause(page, 1400);
    await goto(page, "http://127.0.0.1:3000/tradies?workMode=international");
    await caption(page, copy.workersWorldwide);
    await pause(page, 1400);
  });
  convert(workers, `${destDir}/workers`);

  const career = await record(locale, "career", async (page, copy) => {
    await goto(page, "http://127.0.0.1:3000/");
    await page.locator("#starting-gate").scrollIntoViewIfNeeded();
    await caption(page, copy.careerPathways);
    await pause(page);
    await goto(page, "http://127.0.0.1:3000/pathways");
    await caption(page, copy.careerPathways);
    await pause(page, 1400);
    await goto(page, "http://127.0.0.1:3000/categories#training");
    await caption(page, copy.careerTraining);
    await pause(page, 1400);
    await goto(page, "http://127.0.0.1:3000/readiness");
    await caption(page, copy.careerTraining);
    await pause(page, 1400);
  });
  convert(career, `${destDir}/career-change`);

  const professionals = await record(locale, "professionals", async (page, copy) => {
    await goto(page, "http://127.0.0.1:3000/categories");
    await caption(page, copy.professionalsCategories);
    await pause(page, 1400);
    await goto(page, "http://127.0.0.1:3000/tradies?trade=accounting");
    await caption(page, copy.professionalsFilter);
    await pause(page);
    await page.locator('a[href^="/tradies/"]').first().click();
    await page.waitForTimeout(600);
    await caption(page, copy.professionalsListing);
    await pause(page, 1400);
    await demoLogin(page, "tradie");
    await goto(page, "http://127.0.0.1:3000/tradie/profile");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.62));
    await caption(page, copy.professionalsCredentials);
    await pause(page, 1400);
  });
  convert(professionals, `${destDir}/professionals`);

  const onestop = await record(locale, "onestop", async (page, copy) => {
    await goto(page, "http://127.0.0.1:3000/");
    await caption(page, copy.matchingIntro);
    await pause(page);
    await demoLogin(page, "customer");
    await goto(page, "http://127.0.0.1:3000/jobs/new?intent=quote");
    await caption(page, copy.matchingPost);
    await pause(page, 1300);
    await goto(page, "http://127.0.0.1:3000/pathways");
    await caption(page, copy.onestopLicence);
    await pause(page, 1300);
    await goto(page, "http://127.0.0.1:3000/insurance");
    await caption(page, copy.onestopLicence);
    await pause(page, 1300);
    await goto(page, "http://127.0.0.1:3000/finance");
    await caption(page, copy.onestopLicence);
    await pause(page, 1300);
  });
  convert(onestop, `${destDir}/one-stop`);
  console.log("done", locale);
}

const DEMO_FILES = ["homeowners", "business-government", "workers", "career-change", "professionals", "one-stop"];

function localeReady(locale) {
  return DEMO_FILES.every((name) =>
    ["mp4", "webm", "jpg"].every((ext) => existsSync(`/agent/repos/Ubertradies-Pty-Ltd/public/demos/${locale}/${name}.${ext}`)),
  );
}

for (const locale of locales) {
  if (!DEMO_CAPTIONS[locale]) throw new Error(`Missing captions for ${locale}`);
  if (localeReady(locale) && process.env.FORCE_DEMOS !== "1") {
    console.log("skip", locale);
    continue;
  }
  await recordLocale(locale);
}
