import { chromium } from "playwright";
const browser = await chromium.launch();
for (const [vp, name] of [
  [{ width: 1440, height: 900 }, "desktop"],
  [{ width: 390, height: 844 }, "mobile"],
]) {
  const ctx = await browser.newContext({ viewport: vp });
  const page = await ctx.newPage();
  await page.goto("https://freshpikonline.com/collection/bakery-and-dairy", { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `tests/screenshots/live-plp-${name}.png`, fullPage: false });
  await ctx.close();
}
await browser.close();
console.log("done");
