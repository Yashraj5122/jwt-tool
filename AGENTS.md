# jwt-tool

## Commands
- `npm run dev` — start dev server on `localhost:4321`
- `npm run build` — static build to `dist/`
- `npm run preview` — preview production build locally
- `npx tsc --noEmit` — type-check (no lint script configured)
- `node tests/jwt.test.mjs` — run JWT library tests (no test framework)
- `npm run test:e2e` or `npx playwright test` — run Playwright E2E tests (auto-starts dev server)

## Architecture
- **Astro v5** static site, **React** island for the interactive tool (`client:only`)
- All JWT processing is 100% client-side via `jose` v6 — no SSR for the tool component
- Tailwind v4 configured via `@import "tailwindcss"` in CSS (no `tailwind.config.js`)
- Import alias `@/*` maps to `src/*`

## Key conventions
- `src/lib/jwt.ts` wraps `jose` for encode/decode/verify. `jose` v6 does NOT export `KeyLike` — use `jose.CryptoKey | Uint8Array` instead
- `encodeJwt(payload, secret, algorithm, headerExtra?)` — `headerExtra` fields are spread first, then `alg`/`typ` are set explicitly (function params override user JSON)
- `verifyJwt` tries `importSPKI` first for asymmetric keys, then `importPKCS8`
- `analyzeToken(header, payload)` in `security.ts` checks for alg:none, missing exp/iat, HS+kid exploits, and sensitive claim names
- All tokens/keys stay in-browser — never sent to any server

## Testing
- Manual tests in `tests/jwt.test.mjs` (plain Node.js ESM, no framework) — uses `jose` directly
- Covers: HS256/384/512 encode, decode, verify, wrong secret, expired token, alg:none rejection, large payloads, RS256 asymmetric, future nbf, unicode payload, edge cases (empty string, malformed base64, invalid PEM), minimum key length
- E2E tests in `tests/e2e/jwt-tool/jwt-tool.spec.ts` (Playwright, Page Object Model) — 10 tests across Smoke, Decode, Encode, Verify, Round-trip, Security, Copy, Navigation
- Page Objects: `tests/e2e/base-page.ts` (BasePage with goto/waitForLoad) and `tests/e2e/jwt-tool/jwt-tool-page.ts` (JwtToolPage with tab switching, token actions, verification helpers)
- Playwright config auto-starts dev server via `webServer` on `localhost:4321`
- Selector priority: getByRole → getByLabel → getByText → getByTestId (Playwright skill convention)
- `waitForLoadState("networkidle")` does NOT work — Astro's dev server HMR keeps a persistent WebSocket. Use `"domcontentloaded"` or no wait.
- `jose` v6 enforces minimum key lengths (HS256 needs ≥32 byte key) — the standard jwt.io example token (`"secret"`) will fail verification. Always generate test tokens with a strong key in `beforeAll`

## SEO & Metadata
- `Base.astro` has full Open Graph (title, description, image, url, site_name, locale, image:width/height/alt), Twitter Card (summary_large_image), canonical URL (via `Astro.url`), keywords, robots meta
- JSON-LD `WebApplication` schema with `offers` (free), `author`, `image`, `dateModified`, `applicationSubCategory`
- Sitemap auto-generated via `@astrojs/sitemap` — `dist/sitemap-index.xml` on each build
- `public/robots.txt` allows all, points to sitemap
- `public/og-image.png` — custom 1200×630 design with dark theme, gradient, noise overlay, badge
- `src/pages/404.astro` — branded 404 with link back to tool

## Deployment
- Static output → deploy `dist/` to Cloudflare Pages
- No SSR adapter needed
