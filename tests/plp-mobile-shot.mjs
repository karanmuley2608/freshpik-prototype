import { chromium } from "playwright";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
await page.goto("http://127.0.0.1:5173/collection/bakery-and-dairy", { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.screenshot({ path: "tests/screenshots/plp-mobile-figma.png", fullPage: true });
await browser.close();
console.log("done");
