// Comprehensive stress test for UI + UX of the Freshpik prototype.
// Walks every route, every interactive flow, multiple viewports, and reports
// page-load timing, broken assets, layout overflow, accessibility hits.
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = "http://127.0.0.1:5173";

const pass = (msg) => ({ ok: true, msg });
const fail = (msg) => ({ ok: false, msg });

const report = {
  routes: [],
  flows: [],
  performance: [],
  responsive: [],
  accessibility: [],
  network: { ok: 0, failed: 0, failedUrls: [] },
};

const browser = await chromium.launch();

async function withPage(viewport, fn) {
  const ctx = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    userAgent:
      viewport.width < 600
        ? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit/605.1.15"
        : undefined,
  });
  const page = await ctx.newPage();
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("favicon")) {
      report.network.failedUrls.push(`console.error: ${m.text().slice(0, 120)}`);
    }
  });
  page.on("requestfailed", (req) => {
    if (req.url().startsWith(BASE)) {
      report.network.failed++;
      report.network.failedUrls.push(`${req.url().replace(BASE, "")} — ${req.failure()?.errorText}`);
    }
  });
  page.on("response", (resp) => {
    if (resp.url().startsWith(BASE) && resp.status() < 400) report.network.ok++;
  });
  try {
    await fn(page);
  } finally {
    await ctx.close();
  }
}

// ============== 1. ROUTE LOAD + PERF ==============
const ROUTES = [
  ["home", "/"],
  ["products", "/products"],
  ["collection", "/collection/indulgence"],
  ["pdp", "/product/sepoy-co-peach-lemonade-200ml"],
  ["cart-empty", "/cart/bag"],
  ["wishlist-empty", "/wishlist"],
  ["login", "/login"],
  ["profile", "/profile/details"],
  ["faq", "/faq"],
  ["contact", "/contact-us"],
  ["about", "/page/about-us"],
];

console.log("\n[1/6] Route load + performance ...");
for (const [name, route] of ROUTES) {
  await withPage({ width: 1280, height: 800 }, async (page) => {
    const t0 = Date.now();
    const resp = await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 20000 }).catch((e) => ({ status: () => -1, err: e.message }));
    const loadMs = Date.now() - t0;
    const status = resp.status?.() ?? -1;
    const heading = await page.locator("h1, h2").first().textContent().catch(() => "(none)");
    report.routes.push({ name, route, status, loadMs, heading: heading?.trim().slice(0, 60) });
  });
}

// ============== 2. UX FLOWS (DESKTOP) ==============
console.log("[2/6] UX flows — desktop ...");

// Flow A: Add 2 products from home rail → cart shows correct subtotal
await withPage({ width: 1280, height: 800 }, async (page) => {
  const flow = { name: "home → 2× add → cart subtotal", steps: [] };
  try {
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    flow.steps.push("home loaded");

    // FigmaProductCard uses .add-btn (scoped class), not the global .btn-add
    const addButtons = page.locator(".trending .add-btn");
    const buttonCount = await addButtons.count();
    flow.steps.push(`trending rail has ${buttonCount} Add buttons`);

    await addButtons.nth(0).click();
    await page.waitForTimeout(150);
    await addButtons.nth(0).click(); // same product again → qty 2
    flow.steps.push("clicked Add twice");

    const headerBadge = await page.locator("header .action[aria-label='Cart'] .badge").textContent();
    flow.steps.push(`header cart badge = ${headerBadge}`);
    flow.assert = headerBadge === "2" ? "PASS" : `FAIL (expected 2, got ${headerBadge})`;

    await page.goto(BASE + "/cart/bag", { waitUntil: "networkidle" });
    const itemRows = await page.locator(".items .item").count();
    flow.steps.push(`cart has ${itemRows} item row(s)`);
  } catch (e) {
    flow.error = e.message.split("\n")[0];
  }
  report.flows.push(flow);
});

// Flow B: Wishlist toggle → wishlist page shows item
await withPage({ width: 1280, height: 800 }, async (page) => {
  const flow = { name: "wishlist toggle from PDP", steps: [] };
  try {
    await page.goto(BASE + "/product/ferrero-rocher-200g", { waitUntil: "networkidle" });
    await page.locator(".main-image .wish").click();
    await page.waitForTimeout(200);
    flow.steps.push("clicked wishlist heart on PDP");

    await page.goto(BASE + "/wishlist", { waitUntil: "networkidle" });
    await page.waitForTimeout(200);
    const cards = await page.locator(".pc-card").count();
    flow.steps.push(`wishlist has ${cards} card(s)`);
    flow.assert = cards >= 1 ? "PASS" : "FAIL";
  } catch (e) {
    flow.error = e.message.split("\n")[0];
  }
  report.flows.push(flow);
});

// Flow C: Search submission → URL contains q param
await withPage({ width: 1280, height: 800 }, async (page) => {
  const flow = { name: "header search → /products?q=", steps: [] };
  try {
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    const input = page.locator("header .search input");
    await input.fill("kellogg");
    await input.focus();
    await Promise.race([
      page.waitForURL((u) => u.toString().includes("q=kellogg"), { timeout: 5000 }),
      input.press("Enter"),
    ]);
    await page.waitForTimeout(300);
    flow.steps.push(`landed at ${page.url().replace(BASE, "")}`);
    flow.assert = page.url().includes("q=kellogg") ? "PASS" : "FAIL";
  } catch (e) {
    flow.error = e.message.split("\n")[0];
  }
  report.flows.push(flow);
});

// Flow D: PLP filter — toggle a brand checkbox (filter groups now collapsed by default; expand Brand first)
await withPage({ width: 1280, height: 800 }, async (page) => {
  const flow = { name: "PLP brand filter", steps: [] };
  try {
    await page.goto(BASE + "/products", { waitUntil: "networkidle" });
    const beforeCount = await page.locator(".grid .pc-card").count();
    flow.steps.push(`before: ${beforeCount} cards`);

    // Open the Brand filter group (collapsed by default per live spec)
    await page.locator(".filters .filter-group .fg-head", { hasText: "Brand" }).click();
    await page.waitForTimeout(150);
    // React filter checks by checked state, not value attribute — find label by text
    const brandLabel = page.locator(".filters .check", { hasText: "AMUL" }).first();
    await brandLabel.scrollIntoViewIfNeeded();
    await brandLabel.locator("input[type='checkbox']").check();
    await page.waitForTimeout(300);
    const afterCount = await page.locator(".grid .pc-card").count();
    flow.steps.push(`after AMUL filter: ${afterCount} cards`);
    flow.assert = afterCount > 0 && afterCount < beforeCount ? "PASS" : `FAIL (${beforeCount}→${afterCount})`;
  } catch (e) {
    flow.error = e.message.split("\n")[0];
  }
  report.flows.push(flow);
});

// Flow E: PLP sort → first card price drops when sorted asc
await withPage({ width: 1280, height: 800 }, async (page) => {
  const flow = { name: "PLP sort price-asc", steps: [] };
  try {
    await page.goto(BASE + "/products", { waitUntil: "networkidle" });
    await page.locator(".sort select").selectOption("price-asc");
    await page.waitForTimeout(300);
    const firstPrice = await page.locator(".grid .pc-card .price-now").first().textContent();
    const numeric = parseInt(firstPrice.replace(/\D/g, ""), 10);
    flow.steps.push(`first card after price-asc = ${firstPrice} (${numeric})`);
    flow.assert = numeric < 100 ? "PASS" : `WARN (cheapest ${numeric})`;
  } catch (e) {
    flow.error = e.message.split("\n")[0];
  }
  report.flows.push(flow);
});

// Flow F: Cart stepper + remove
await withPage({ width: 1280, height: 800 }, async (page) => {
  const flow = { name: "cart stepper + remove", steps: [] };
  try {
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.locator(".trending .add-btn").first().click();
    await page.goto(BASE + "/cart/bag", { waitUntil: "networkidle" });

    const stepper = page.locator(".items .item .stepper");
    await stepper.locator("button").nth(1).click(); // +
    await page.waitForTimeout(150);
    const qty1 = await stepper.locator("span").textContent();
    flow.steps.push(`after + : qty ${qty1}`);

    await stepper.locator("button").nth(0).click(); // −
    await stepper.locator("button").nth(0).click(); // − again → 0 → removes
    await page.waitForTimeout(200);
    const empty = await page.locator(".empty h2").isVisible().catch(() => false);
    flow.steps.push(`after −− : empty state ${empty ? "shown" : "not shown"}`);
    flow.assert = empty ? "PASS" : "FAIL";
  } catch (e) {
    flow.error = e.message.split("\n")[0];
  }
  report.flows.push(flow);
});

// Flow G: Coupon apply → bill total decreases (only valid codes work now)
await withPage({ width: 1280, height: 800 }, async (page) => {
  const flow = { name: "cart coupon apply (SAVE10)", steps: [] };
  try {
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.locator(".trending .add-btn").first().click();
    await page.goto(BASE + "/cart/bag", { waitUntil: "networkidle" });

    const totalBefore = await page.locator(".bill-row.total span").nth(1).textContent();
    flow.steps.push(`total before = ${totalBefore}`);

    await page.locator(".coupon input").fill("SAVE10");
    await page.locator(".coupon .apply-btn").click();
    await page.waitForTimeout(200);
    const totalAfter = await page.locator(".bill-row.total span").nth(1).textContent();
    flow.steps.push(`total after coupon = ${totalAfter}`);
    flow.assert = totalAfter !== totalBefore ? "PASS" : "FAIL";
  } catch (e) {
    flow.error = e.message.split("\n")[0];
  }
  report.flows.push(flow);
});

// Flow H: Login phone → OTP → profile
await withPage({ width: 1280, height: 800 }, async (page) => {
  const flow = { name: "login flow phone→OTP→profile", steps: [] };
  try {
    await page.goto(BASE + "/login", { waitUntil: "networkidle" });
    await page.locator("input[type='tel']").fill("9876543210");
    await page.locator("button.continue").click();
    await page.waitForTimeout(150);
    flow.steps.push("phone entered + continue");
    // Wait for Vue to swap to OTP step
    await page.waitForTimeout(300);
    await page.locator("input[type='tel']").fill("123456");
    await page.locator("button.continue").click();
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(300);
    flow.steps.push(`landed at ${page.url().replace(BASE, "")}`);
    flow.assert = page.url().includes("/profile") ? "PASS" : "FAIL";
  } catch (e) {
    flow.error = e.message.split("\n")[0];
  }
  report.flows.push(flow);
});

// Flow I: Mega menu hover (desktop)
await withPage({ width: 1280, height: 800 }, async (page) => {
  const flow = { name: "mega-menu hover (Kitchen Pantry)", steps: [] };
  try {
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    const item = page.locator(".catnav-item", { hasText: "Kitchen Pantry" });
    await item.hover();
    await page.waitForTimeout(250);
    const megaVisible = await page.locator(".mega").first().isVisible().catch(() => false);
    flow.steps.push(`mega visible: ${megaVisible}`);
    if (megaVisible) {
      const linkCount = await page.locator(".mega .mega-link").count();
      flow.steps.push(`mega has ${linkCount} sub-links`);
    }
    flow.assert = megaVisible ? "PASS" : "FAIL";
  } catch (e) {
    flow.error = e.message.split("\n")[0];
  }
  report.flows.push(flow);
});

// ============== 3. UX FLOWS (MOBILE) ==============
console.log("[3/6] UX flows — mobile ...");

// Flow J: Mobile bottom nav navigates to /categories
await withPage({ width: 390, height: 844 }, async (page) => {
  const flow = { name: "mobile bottom nav → /categories", steps: [] };
  try {
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    const mbnVisible = await page.locator(".mbn").isVisible();
    flow.steps.push(`bottom nav visible: ${mbnVisible}`);

    await page.locator(".mbn .item").nth(1).click(); // Categories button → routes to /categories
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(200);
    const onCategoriesPage = page.url().includes("/categories");
    flow.steps.push(`landed at ${page.url().replace(BASE, "")}`);

    let cardCount = 0;
    if (onCategoriesPage) {
      cardCount = await page.locator(".cat-card").count();
      flow.steps.push(`page has ${cardCount} L1 category cards`);
    }
    flow.assert = mbnVisible && onCategoriesPage && cardCount > 0 ? "PASS" : "FAIL";
  } catch (e) {
    flow.error = e.message.split("\n")[0];
  }
  report.flows.push(flow);
});

// ============== 4. RESPONSIVE / OVERFLOW ==============
console.log("[4/6] Responsive overflow checks ...");
const VIEWPORTS = [
  { name: "ultra-wide", width: 1920, height: 1080 },
  { name: "desktop", width: 1280, height: 800 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "mobile-l", width: 414, height: 896 },
  { name: "mobile-s", width: 360, height: 640 },
];

for (const vp of VIEWPORTS) {
  await withPage({ width: vp.width, height: vp.height }, async (page) => {
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    const overflow = await page.evaluate(() => ({
      docW: document.documentElement.scrollWidth,
      winW: window.innerWidth,
      bodyW: document.body.scrollWidth,
    }));
    const horizontalScroll = overflow.docW > overflow.winW + 1;
    report.responsive.push({
      viewport: `${vp.name} ${vp.width}×${vp.height}`,
      window: overflow.winW,
      doc: overflow.docW,
      horizontalScroll,
      result: horizontalScroll ? "FAIL — horizontal scroll" : "PASS",
    });
  });
}

// ============== 5. ACCESSIBILITY QUICK SCAN ==============
console.log("[5/6] Accessibility quick scan ...");
await withPage({ width: 1280, height: 800 }, async (page) => {
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const a11y = await page.evaluate(() => {
    const issues = [];
    document.querySelectorAll("img").forEach((img) => {
      if (!img.alt && !img.getAttribute("aria-hidden"))
        issues.push(`img missing alt: ${img.src.slice(-50)}`);
    });
    document.querySelectorAll("button").forEach((b) => {
      if (!b.textContent.trim() && !b.getAttribute("aria-label"))
        issues.push(`button no text/aria-label`);
    });
    document.querySelectorAll("a").forEach((a) => {
      if (!a.textContent.trim() && !a.getAttribute("aria-label") && !a.querySelector("img,svg"))
        issues.push(`link no text/aria/icon: ${a.href}`);
    });
    const h1 = document.querySelectorAll("h1").length;
    return { issues: issues.slice(0, 12), totalIssues: issues.length, h1Count: h1 };
  });
  report.accessibility.push({ page: "/", ...a11y });
});

// ============== 6. PERF: HOMEPAGE METRICS ==============
console.log("[6/6] Homepage perf metrics ...");
await withPage({ width: 1280, height: 800 }, async (page) => {
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const metrics = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    const res = performance.getEntriesByType("resource");
    const slow = res.filter((r) => r.duration > 500).map((r) => ({ url: r.name.split("/").pop(), dur: Math.round(r.duration) }));
    const totalBytes = res.reduce((s, r) => s + (r.transferSize || 0), 0);
    return {
      domContentLoaded: Math.round(nav?.domContentLoadedEventEnd ?? -1),
      loaded: Math.round(nav?.loadEventEnd ?? -1),
      resourceCount: res.length,
      totalBytesKB: Math.round(totalBytes / 1024),
      slowResources: slow.slice(0, 5),
    };
  });
  report.performance.push({ page: "/", ...metrics });
});

await browser.close();

// ============== REPORT OUT ==============
const line = (c = "─") => console.log(c.repeat(70));

console.log("\n");
line("═");
console.log("                STRESS TEST REPORT — Freshpik prototype");
line("═");

// 1
console.log("\n[1] ROUTE LOAD + PERF\n");
console.log("  Route                          status  load(ms)  H1/H2 heading");
line();
for (const r of report.routes) {
  console.log(
    `  ${r.route.padEnd(30)} ${String(r.status).padStart(4)}  ${String(r.loadMs).padStart(6)}    ${r.heading || ""}`
  );
}

// 2
console.log("\n[2] UX FLOWS\n");
for (const f of report.flows) {
  const tag = f.error ? "✗ ERR " : f.assert === "PASS" ? "✓ PASS" : f.assert?.startsWith("WARN") ? "⚠ WARN" : "✗ FAIL";
  console.log(`  ${tag}  ${f.name}`);
  for (const s of f.steps) console.log(`         · ${s}`);
  if (f.assert) console.log(`         → ${f.assert}`);
  if (f.error) console.log(`         → ERROR: ${f.error}`);
}

// 3
console.log("\n[3] RESPONSIVE OVERFLOW\n");
console.log("  Viewport                  win    doc    result");
line();
for (const r of report.responsive) {
  const tag = r.horizontalScroll ? "✗" : "✓";
  console.log(`  ${tag} ${r.viewport.padEnd(24)} ${String(r.window).padStart(4)}  ${String(r.doc).padStart(4)}   ${r.result}`);
}

// 4
console.log("\n[4] ACCESSIBILITY (quick)\n");
for (const a of report.accessibility) {
  const tag = a.totalIssues === 0 ? "✓" : a.totalIssues < 5 ? "⚠" : "✗";
  console.log(`  ${tag} ${a.page}: ${a.totalIssues} issue(s), h1 count = ${a.h1Count}`);
  for (const i of a.issues) console.log(`         · ${i}`);
}

// 5
console.log("\n[5] HOMEPAGE PERF METRICS\n");
for (const p of report.performance) {
  console.log(`  Page              : ${p.page}`);
  console.log(`  DOMContentLoaded  : ${p.domContentLoaded} ms`);
  console.log(`  Window load       : ${p.loaded} ms`);
  console.log(`  Resources fetched : ${p.resourceCount}`);
  console.log(`  Total transfer    : ${p.totalBytesKB} KB`);
  if (p.slowResources.length) {
    console.log(`  Slow (>500ms)     :`);
    for (const r of p.slowResources) console.log(`     · ${r.dur} ms  ${r.url}`);
  }
}

// 6
console.log("\n[6] NETWORK\n");
console.log(`  ✓ ${report.network.ok} successful local requests`);
console.log(`  ✗ ${report.network.failed} failed local requests`);
if (report.network.failedUrls.length) {
  for (const u of report.network.failedUrls.slice(0, 8)) console.log(`     - ${u}`);
}

// Summary
const totalFlows = report.flows.length;
const passedFlows = report.flows.filter((f) => f.assert === "PASS").length;
const overflowCount = report.responsive.filter((r) => r.horizontalScroll).length;
const a11yCount = report.accessibility.reduce((s, a) => s + a.totalIssues, 0);

console.log("\n");
line("═");
console.log(
  `  SUMMARY: ${passedFlows}/${totalFlows} flows pass · ` +
    `${VIEWPORTS.length - overflowCount}/${VIEWPORTS.length} viewports clean · ` +
    `${a11yCount} a11y hits · ` +
    `${report.network.failed} broken requests`
);
line("═");
console.log("");
