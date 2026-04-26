import { chromium } from "playwright";
const browser = await chromium.launch();
for (const [vp, name] of [
  [{ width: 1440, height: 900 }, "desktop"],
  [{ width: 390, height: 844 }, "mobile"],
]) {
  const ctx = await browser.newContext({ viewport: vp });
  const page = await ctx.newPage();
  await page.goto("http://127.0.0.1:5173/collection/bakery-and-dairy", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `tests/screenshots/local-plp-${name}.png`, fullPage: false });
  await ctx.close();
}
await browser.close();
console.log("done");
