# JWT Tool

A free, client-side JWT decoder, encoder, and verifier built with [Astro](https://astro.build) and [React](https://react.dev).

Decode, inspect, verify, and sign JSON Web Tokens — all in your browser. No server calls, no data leaks.

## Features

- **Decode** — inspect JWT header, payload, and signature with automatic JSON formatting
- **Encode** — sign custom payloads with HMAC (HS256/384/512), RSA (RS256/384/512), or ECDSA (ES256/384/512)
- **Verify** — cryptographically verify JWT signatures using a secret or public key
- **Security analysis** — detects alg:none tokens, missing expiration, HS+kid exploits, and sensitive claims in payload
- **100% client-side** — powered by [jose](https://github.com/panva/jose) and the Web Crypto API

## Getting Started

```bash
npm install
npm run dev        # dev server at localhost:4321
npm run build      # static build to dist/
npm run preview    # preview production build
```

### Testing

```bash
node tests/jwt.test.mjs          # unit tests (plain ESM, no framework)
npm run test:e2e                  # Playwright E2E tests
npx tsc --noEmit                  # typecheck
npx prettier --check src/         # format check
```

## Deployment

Builds to a static `dist/` directory. Deploy to any static host — Cloudflare Pages, Netlify, Vercel, etc.

```bash
npm run build
```

## Tech Stack

- [Astro](https://astro.build) v5 — static site generation
- [React](https://react.dev) 19 — interactive tool component
- [jose](https://github.com/panva/jose) v6 — JWT signing and verification
- [Tailwind CSS](https://tailwindcss.com) v4 — styling
- [Playwright](https://playwright.dev) — E2E testing

## License

MIT
