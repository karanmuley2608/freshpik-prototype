# CLAUDE.md — Freshpik prototype

This file gives Claude Code (claude.ai/code) the working context for this folder.

## What this is

A **standalone React 18 + Vite prototype** of the Freshpik storefront, modeled on [freshpikonline.com](https://freshpikonline.com) and the corresponding Figma file ("Jio-Freshpik", file key `ULxwW2Q6tbl8avuN3LM5A8`). It is **not** the production site, **not** the Fynd theme that lives in the parent folder. It runs locally with no backend — all product data is mocked in [src/data/mock.js](src/data/mock.js), all cart/wishlist/user state persists to `localStorage`.

The prototype was originally written in Vue 3 + Vue Router and migrated to React 18 + react-router-dom. Several .css files retain class names that were originally Vue scoped styles, which is why some component-specific class prefixes like `.pc-card`, `.fpc-card`, `.mplp-card`, `.mfs-...` exist — they're the renamed scoped classes.

**Live deployment:** https://prototype-three-umber.vercel.app (Vercel project `prototype` under scope `karanmuley-9622s-projects`).

## Stack

| Concern | Library |
|---|---|
| UI framework | React 18.3 |
| Router | react-router-dom 6 (`<Routes>` / `<Route>`, `useNavigate`, `useLocation`, `useParams`) |
| State | React Context + `useState` (no Redux/Zustand) — see [src/AppProvider.jsx](src/AppProvider.jsx) |
| Build | Vite 5 + `@vitejs/plugin-react` |
| Styling | Plain CSS, co-located per component (`Foo.jsx` + `Foo.css`) imported from the JSX. Global tokens in [src/styles/tokens.css](src/styles/tokens.css). No CSS-in-JS, no Tailwind. |
| Data | Static mocks in [src/data/mock.js](src/data/mock.js) |
| Tests | Playwright via Node ESM scripts under [tests/](tests/) — no Jest, no Vitest. |
| Hosting | Vercel (config in [vercel.json](vercel.json)) |

There is no TypeScript. There is no ESLint config. There is no test runner config — Playwright is invoked directly via `node tests/<file>.mjs`.

## Common commands

```bash
npm install              # install deps
npm run dev              # vite dev server on http://127.0.0.1:5173/
npm run build            # production build to dist/
npm run preview          # preview the prod build locally

node tests/smoke.mjs     # 22 routes × 2 viewports, full-page screenshots, console-error scan
node tests/stress.mjs    # 10 UX flows + 5 viewport overflow checks + a11y + perf metrics
node tests/home-shot.mjs # capture desktop + mobile home screenshots
node tests/plp-mobile-shot.mjs  # mobile PLP screenshot

# Vercel deploy (requires VERCEL_TOKEN or `vercel login`):
vercel deploy --yes --token <TOKEN> --scope karanmuley-9622s-projects
vercel deploy --prod --yes --token <TOKEN> --scope karanmuley-9622s-projects
```

## Architecture

### Entry & root

- [index.html](index.html) — single root `<div id="app">`, loads Google Fonts (DM Sans, Montserrat), favicon points at the Freshpik SVG on JioCommerce CDN.
- [src/main.jsx](src/main.jsx) — `ReactDOM.createRoot` + `<BrowserRouter>` + `<App />`.
- [src/App.jsx](src/App.jsx) — `<AppProvider>` wraps the route tree. Defines all routes, lazy-loads each view via `React.lazy()`, includes `<RequireAuth>` for the `/profile/:tab?` route, and `<ScrollToTop />` to reset scroll on path change.
- [src/AppProvider.jsx](src/AppProvider.jsx) — central context: `useCart`, `useWishlist`, `useUser`, `useLocation` hooks. Each piece persists to `localStorage` via `safeRead`/`safeWrite` (try/catch around storage calls). User login writes synchronously so the auth guard sees the latest state.
- **Footer is removed** — this is meant as an in-app webview, only the header + bottom mobile nav are persistent chrome.

### Routes (in [App.jsx](src/App.jsx))

| Path | Component | Notes |
|---|---|---|
| `/` | `Home` | Hero carousel, Shop By Category, Trending, Healthy Snacks banner, Specials, Health & Digestive, Featured Brands |
| `/products` | `PLP` | All products, supports `?q=`, `?brand=`, `?category=` query filters |
| `/collection/:slug` | `PLP` | Same component, scoped to one collection |
| `/product/:slug` | `PDP` | Image gallery, sticky bottom CTA on mobile, key features, additional info |
| `/cart/bag` | `Cart` | OOS warnings, coupon validation (only `SAVE10`/`FRESH20`/`WELCOME50` work), bill panel |
| `/categories` | `Categories` | L1 grid + inline L2 expansion, first card pre-expanded (matches Figma 18650-148629) |
| `/wishlist` | `Wishlist` | Grid + empty state |
| `/login` | `Login` | Phone → OTP flow, mock OTP is `123456`, 30-second resend cooldown |
| `/profile/:tab?` | `Profile` | **auth-guarded** via `<RequireAuth>`. Tabs: details / orders / refund / addresses / help |
| `/page/:slug` | `StaticPage` | About, Shipping, Returns, Privacy, Terms, Fees |
| `/contact-us` | `StaticPage` | Contact form variant of StaticPage |
| `/faq` | `StaticPage` | FAQ accordion variant (single-open at a time) |
| `*` | redirect to `/` | Catch-all |

### Components

- [SiteHeader.jsx](src/components/SiteHeader.jsx) — branches on `isMobile` (≤900px). Mobile = cream pill with logo + location + 3 icons. Desktop = white bar with logo, location pill, search, account dropdown (when logged in), wishlist/cart icons, plus a category nav row with hover mega-menu (`MEGA_MENU` constant inside the file).
- [MobileBottomNav.jsx](src/components/MobileBottomNav.jsx) — 3-tab nav (Home / Categories / Account), only visible at ≤900px. Shows orange indicator on active tab.
- 3 product card variants — pick the one that fits the layout you're working in:
  - [ProductCard.jsx](src/components/ProductCard.jsx) — desktop wide card with vertical layout (used in Wishlist, PDP suggestions, desktop PLP grid). Class prefix `.pc-`.
  - [FigmaProductCard.jsx](src/components/FigmaProductCard.jsx) — 152px-wide bordered card matching Figma trending rail spec. Used in Home rails. Class prefix `.fpc-`.
  - [MobilePLPCard.jsx](src/components/MobilePLPCard.jsx) — horizontal 104px-tall card with image left + info right, includes in-cart counter when qty > 0. Used in mobile PLP. Class prefix `.mplp-`.
- [MobileSortSheet.jsx](src/components/MobileSortSheet.jsx), [MobileFilterSheet.jsx](src/components/MobileFilterSheet.jsx) — full-screen sheets, body scroll-locked while open.

### Data layer

[src/data/mock.js](src/data/mock.js) is the single source of truth. Key exports:

- `mainNav` — 6 desktop category nav entries
- `shopByCategory` (12 cards, desktop) and `shopByCategoryMobile` (7 cards, matches live freshpikonline.com mobile)
- `heroBanners`, `freshpikSpecials`, `featuredBrands`, `getGroomedCards`, `newArrivals` — section content
- `PRODUCTS` array + `healthAndDigestive` array, merged into `products`
- `getProduct(slug)` — searches the merged catalog (covers both PRODUCTS and healthAndDigestive)
- `getProductsByCollection(slug)`, `searchProducts(query)`
- `categoryTree` — used by `/categories` (14 L1 → L2 nested hierarchy)
- `collectionTitles` — slug → label map for breadcrumbs and filter sidebar

If you add a product, set `inStock: false` to test OOS handling. Set `discount: <number>` for the sale ribbon.

### Styling

Three layers:

1. **Tokens** in [src/styles/tokens.css](src/styles/tokens.css) — full Reliance/Freshpik color system pulled from the Figma file (orange `#F79834`, cream `#FEF2E5`, gray scale, typography sizes, radii, shadows).
2. **Base** in [src/styles/base.css](src/styles/base.css) — resets, container, primary/secondary buttons, badges, body `overflow-x: hidden` (defends against the rare desktop overflow we saw at 1280px).
3. **Component CSS** — every component has a sibling `.css` file imported from the JSX. Class names are unique per component (`.fpc-card` not `.card`) to avoid the cascade conflicts you'd get with global names.

Fonts: DM Sans (UI body) + Montserrat (display). Both loaded once from Google Fonts in [index.html](index.html). The Vue version used Plus Jakarta Sans / Neue Montreal — that switch is intentional and matches the Reliance design tokens.

## Gotchas / non-obvious behavior

- **OOS guard lives in every add handler.** `cart.addItem`, `cart.setQty` (when increasing), and the per-component `onAdd` handlers all early-return if `!product.inStock`. Don't strip those — the cart-page OOS warning is a UX hint, not the only line of defense.
- **`getProduct` searches the merged catalog**, not just `PRODUCTS`. If you add a new mock array, merge it into `products` in mock.js or the PDP will 404.
- **Profile route uses `<RequireAuth>`, not a `router.beforeEach`.** It reads `useUser().state.loggedIn`. The user state is hydrated from localStorage synchronously inside `useState(() => safeRead(...))`, so the guard sees the right value on first render.
- **Cart coupons are hardcoded.** Only `SAVE10`, `FRESH20`, `WELCOME50` are accepted (10/20/50% off). Anything else triggers the inline error. The codes live in `VALID_COUPONS` inside [Cart.jsx](src/views/Cart.jsx).
- **Mock OTP is `123456`.** Anything else shows "Invalid OTP. Hint: try 123456 (mock)." The login flow has a 30-second resend cooldown enforced by `setInterval` cleared on unmount.
- **Mobile breakpoint is 900px.** Set in `SiteHeader.jsx` (`MOBILE_BREAKPOINT`) and in CSS. Below this width: cream mobile header, bottom nav visible, mobile PLP cards, sticky PDP CTA. Don't add a third breakpoint without coordinating these.
- **The mobile PLP filter sheet locks body scroll** via `document.body.style.overflow = "hidden"` in a `useEffect`. Same in the sort sheet. Both clean up on unmount and on `show=false`.
- **Hero autoplay restarts on manual nav** so the dot indicators stay synced. Hovering or focusing the prev/next arrows pauses autoplay (refs to a `autoplayPaused` ref boolean).
- **Categories page pre-expands the first L1 card** on mount, matching Figma 18650-148629. Tap again to collapse.

## Tests

Three Playwright scripts live under [tests/](tests/). They drive `chromium` directly — no test runner, no `playwright.config.js`. Each script imports `playwright` and writes screenshots to `tests/screenshots/`.

- **smoke.mjs** — visits 11 routes × 2 viewports (desktop 1280×900, mobile 390×844), captures full-page screenshots, asserts HTTP 200 + zero console errors. Includes a basic interaction flow (home → click trending product → cart should have 1 item).
- **stress.mjs** — 10 UX flows (add to cart, wishlist toggle, header search, PLP brand filter, PLP sort, cart stepper + remove, cart coupon SAVE10, login phone→OTP→profile, mega-menu hover, mobile bottom nav → /categories) + 5 viewport overflow checks + a11y quick scan + homepage perf metrics. Reports PASS/FAIL per flow.
- **home-shot.mjs**, **plp-local-shot.mjs**, **plp-mobile-shot.mjs**, **cats-shot.mjs**, **plp-sheets-shot.mjs**, **plp-live-shot.mjs**, **live-home-shot.mjs** — single-purpose screenshot scripts for visual regression vs the Figma file or vs the live freshpikonline.com.

The dev server must be running on `:5173` before running any of these. `tests/screenshots/` is gitignored.

## Deployment

Vercel via `vercel deploy`. The first deploy was performed using a `--token` flag; subsequent ones can use `vercel login` interactive auth. The project is linked to scope `karanmuley-9622s-projects` and named `prototype`. [vercel.json](vercel.json) configures:

- `framework: "vite"`
- `buildCommand: "npm run build"`
- `outputDirectory: "dist"`
- SPA rewrite: `/(.*) → /` so deep links resolve client-side
- `Cache-Control: public, max-age=31536000, immutable` for `/assets/*`

Production deploy URL: https://prototype-three-umber.vercel.app

The deploy bundle is ~211 KB main + lazy chunks per route, ~80 KB gzipped for the entry route.

## What's intentionally not here

- No backend, no API calls. Cart and login flows are mocked end-to-end.
- No order placement, no payment integration. The "Add Address To Continue" CTA in the cart fires an `alert()` and stops there.
- No image CDN besides Unsplash placeholders + the JioCommerce-hosted Freshpik logo.
- No SSR. This is a pure client SPA. SEO is unsupported by design.
- No analytics, no error tracking. Console is the only feedback channel.
- The previous Vue + Fynd FDK theme that lived in the parent `freshpik/` folder is **separate** from this prototype. The two share the brand identity but no code.
