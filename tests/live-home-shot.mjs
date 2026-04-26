// MOBILE VIEW capture of live freshpikonline.com — uses iPhone-class viewport + UA
import { chromium, devices } from "playwright";
const browser = await chromium.launch();
const ctx = await browser.newContext({
  ...devices["iPhone 13"],
});
const page = await ctx.newPage();
try {
  await page.goto("https://freshpikonline.com/", { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(4000);
  await page.screenshot({ path: "tests/screenshots/live-home-mobile.png", fullPage: true });
  console.log("ok mobile shot saved");
} catch (e) {
  console.log("err:", e.message.slice(0, 120));
}
await browser.close();
