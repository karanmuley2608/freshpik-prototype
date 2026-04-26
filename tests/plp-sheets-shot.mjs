import { chromium } from "playwright";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();

// First add a product to cart so we see the counter on PLP
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.evaluate(() => {
  const cur = JSON.parse(localStorage.getItem("freshpik:cart") || "[]");
  cur.push({ slug: "amul-cow-milk-1l", quantity: 2, price: 64, mrp: 65, discount: 1, qty: "1 L", name: "Amul Cow Milk", brand: "AMUL", inStock: true, image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600", category: "bakery-and-dairy" });
  localStorage.setItem("freshpik:cart", JSON.stringify(cur));
});

// PLP filtered (with counter card visible)
await page.goto("http://127.0.0.1:5173/collection/bakery-and-dairy", { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.screenshot({ path: "tests/screenshots/plp-filtered.png", fullPage: false });

// Sort sheet
await page.locator(".m-fs-bar button").nth(1).click();
await page.waitForTimeout(400);
await page.screenshot({ path: "tests/screenshots/plp-sort-sheet.png", fullPage: false });
await page.locator(".sheet .back").click();
await page.waitForTimeout(400);

// Filter sheet
await page.locator(".m-fs-bar button").nth(0).click();
await page.waitForTimeout(400);
await page.screenshot({ path: "tests/screenshots/plp-filter-sheet.png", fullPage: false });

await browser.close();
console.log("done");
