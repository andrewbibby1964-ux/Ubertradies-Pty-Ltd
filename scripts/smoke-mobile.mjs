import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const base = process.env.SMOKE_BASE_URL || "http://127.0.0.1:3000";

async function loadPlaywright() {
  try {
    return await import("playwright");
  } catch {
    throw new Error("Playwright is required for the mobile smoke test. Install it with npm install -D playwright.");
  }
}

async function waitForServer() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch(`${base}/api/health`);
      if (res.ok || res.status === 503) return;
    } catch {
      // Server is still starting.
    }
    await delay(500);
  }
  throw new Error(`Server at ${base} did not become ready.`);
}

async function main() {
  const { chromium } = await loadPlaywright();
  await waitForServer();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const stamp = Date.now();

  await page.goto(`${base}/register?role=customer`, { waitUntil: "networkidle" });
  await page.fill('input[name="name"]', "Smoke Customer");
  await page.fill('input[name="email"]', `smoke-customer-${stamp}@example.com`);
  await page.fill('input[name="password"]', "SmokeTest123");
  await page.fill('input[name="phone"]', "0412345678");
  const privacy = page.locator('input[name="privacyAccepted"], input[type="checkbox"]').first();
  if (await privacy.count()) await privacy.check();
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1500);

  await page.goto(`${base}/jobs/new`, { waitUntil: "networkidle" });
  const title = page.locator('input[name="title"]');
  if (await title.count()) await title.fill("Leaking kitchen tap");
  const description = page.locator('textarea[name="description"]');
  if (await description.count()) await description.fill("The kitchen tap is leaking and needs a plumber this week.");
  const suburb = page.locator('input[name="suburb"]');
  if (await suburb.count()) await suburb.fill("Terrigal");

  const quote = await fetch(`${base}/api/jobs/00000000-0000-4000-8000-000000000001/quotes`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ price: 100, timeframe: "2 days", scopeNotes: "Smoke quote" }),
  });
  if (quote.ok) throw new Error("Unauthenticated quoting should fail.");

  const payment = await fetch(`${base}/api/payments/confirm`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ sessionId: "cs_test_failed" }),
  });
  if (payment.ok) throw new Error("Payment confirmation without a signed-in customer should fail.");

  await page.goto(`${base}/payments?checkout=cancelled`, { waitUntil: "networkidle" });
  await page.goto(`${base}/pricing`, { waitUntil: "networkidle" });
  const pricingText = await page.textContent("body");
  if (!pricingText?.includes("What is free") || !pricingText.includes("Do credits expire?")) {
    throw new Error("Pricing page did not show the public fee explanation.");
  }

  await browser.close();
  console.log("Mobile smoke test passed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

void spawn;
