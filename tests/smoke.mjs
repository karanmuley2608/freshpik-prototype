// Playwright smoke test — walks every route on the prototype,
// takes desktop + mobile screenshots, and reports console errors.
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SHOTS = path.join(__dirname, "screenshots");
fs.mkdirSync(SHOTS, { recursive: true });

const BASE = "http://127.0.0.1:5173";
const ROUTES = [
  ["home", "/"],
  ["products", "/products"],
  ["collection-indulgence", "/collection/indulgence"],
  ["pdp", "/product/sepoy-co-peach-lemonade-200ml"],
  ["cart-empty", "/cart/bag"],
  ["wishlist-empty", "/wishlist"],
  ["login", "/login"],
  ["profile", "/profile/details"],
  ["faq", "/faq"],
  ["contact", "/contact-us"],
  ["about", "/page/about-us"],
];

const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

const results = [];

const browser = await chromium.launch();

for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 2,
  });

  for (const [label, route] of ROUTES) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
    });
    page.on("requestfailed", (req) => {
      // ignore favicon / external image fetches; only flag local
      const url = req.url();
      if (url.startsWith(BASE)) {
        errors.push(`requestfailed: ${url} — ${req.failure()?.errorText}`);
      }
    });

    const url = BASE + route;
    let status = "ok";
    let httpCode = null;
    try {
      const resp = await page.goto(url, { waitUntil: "networkidle", timeout: 15000 });
      httpCode = resp?.status();
      if (!resp || !resp.ok()) status = `http-${httpCode}`;
    } catch (e) {
      status = `nav-fail: ${e.message.split("\n")[0]}`;
    }

    // Wait a touch for transitions/HMR
    await page.waitForTimeout(400);

    const shot = path.join(SHOTS, `${vp.name}-${label}.png`);
    try {
      await page.screenshot({ path: shot, fullPage: true });
    } catch (e) {
      errors.push(`screenshot-fail: ${e.message}`);
    }

    // Quick assertion: header logo present
    const logoVisible = await page
      .locator("header.site-header img").first()
      .isVisible()
      .catch(() => false);

    results.push({
      viewport: vp.name,
      route: route,
      status,
      httpCode,
      logoVisible,
      errors: errors.slice(0, 5),
      screenshot: path.relative(__dirname, shot),
    });

    await page.close();
  }

  await ctx.close();
}

// Interaction probe: home → click first product → add to cart → open cart → expect 1 item
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const flow = { steps: [] };

try {
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  flow.steps.push("home loaded");

  await page.locator(".trending-band .rail-item .name").first().click();
  await page.waitForLoadState("networkidle");
  flow.steps.push(`PDP loaded at ${page.url().replace(BASE, "")}`);

  await page.locator(".cta-row .btn-primary, .cta-row button.big").first().click();
  flow.steps.push("clicked Add to Cart");

  await page.goto(BASE + "/cart/bag", { waitUntil: "networkidle" });
  const itemCount = await page.locator(".items .item").count();
  flow.steps.push(`cart has ${itemCount} item row(s)`);
  flow.cartItems = itemCount;
} catch (e) {
  flow.error = e.message.split("\n")[0];
}
await ctx.close();
await browser.close();

const totalErrors = results.reduce((s, r) => s + r.errors.length, 0);
console.log("\n=== SMOKE TEST REPORT ===\n");
for (const r of results) {
  const tag = r.errors.length === 0 && r.status === "ok" ? "✓" : "✗";
  console.log(
    `${tag} [${r.viewport}] ${r.route.padEnd(40)} status=${r.status.padEnd(10)} logo=${r.logoVisible ? "yes" : "no"}  errs=${r.errors.length}`
  );
  for (const e of r.errors) console.log(`     - ${e}`);
}
console.log("\n=== INTERACTION FLOW ===");
for (const s of flow.steps) console.log(`  • ${s}`);
if (flow.error) console.log(`  ✗ ${flow.error}`);
console.log(`\nTotal console errors across all routes: ${totalErrors}`);
console.log(`Screenshots written to: ${SHOTS}\n`);

// Exit non-zero if any errors
if (totalErrors > 0 || results.some((r) => r.status !== "ok")) process.exit(1);
