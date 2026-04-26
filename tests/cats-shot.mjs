import { chromium } from "playwright";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
await page.goto("http://127.0.0.1:5173/categories", { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.screenshot({ path: "tests/screenshots/cats-l1.png", fullPage: true });
// click the first category to expand
await page.locator(".cat-card").first().click();
await page.waitForTimeout(400);
await page.screenshot({ path: "tests/screenshots/cats-l2.png", fullPage: true });
await browser.close();
console.log("done");
