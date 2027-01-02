# AGENTS.md

## Project

Online shop for Watch Fusion Kenya, a gift-watch retailer in Nairobi. Most customer contact and ordering happens on WhatsApp, and the site supports that (`OrderOnWhatsApp`, `WhatsAppButton`, `whatsappOrder.ts`).

Next.js 15.5 (App Router), React 19, TypeScript, Tailwind CSS 3, Zustand, GSAP. It is a headless Wix storefront: products, categories, cart, checkout and members live in the shop's Wix site (Catalog V3), and this repo is only the front end. Production is www.watchfusionkenya.com on Wix-managed hosting (Cloudflare Workers runtime, built with OpenNext). store.watchfusionkenya.com and the bare domain redirect to it.

The repo is `Watch-Fusion-Ke/website`. It was taken over from a previous developer, whose repo is kept as the `upstream` remote and is never pushed to.

Treat anything that could give a shopper a bad experience (broken checkout, wrong prices, failed forms, slow pages) as high priority.

## Commands

- `npm test` (Vitest), `npm run lint`, `npm run typecheck`, `npm run build:wix:preview`. CI runs all four on every PR and on pushes to `main` and `develop`.
- `npm run preview:wix` makes a preview on Wix. `npm run release:wix` publishes the live shop from a clean copy of the newest `main` (owner's or operator's step, never an agent's unless asked). Both need Node 24.22.1 or later.
- `bash scripts/smoke.sh <address>` checks pages, delivery and the contact form. Add `--live` on the live shop to check Tag Manager and login too.

## Branch model & deploy

See `docs/branching.md`.

1. Branch from `develop` (`feat/`, `fix/`, `chore/`, `docs/`).
2. Open a PR into `develop` (as a draft unless told otherwise). Checks must pass. Merge commit.
3. The owner reviews the `develop` preview, then one release PR `develop` → `main` ships it.
4. A hotfix goes to `main` through its own PR, then `main` is merged straight back into `develop`.

The shop's GitHub account merges every PR. Agents never merge.

- The preview uses the live store. An order placed on it is a real order.
- A live release needs `WIX_CLIENT_SECRET` in the shell or workflow. A green preview does not prove the live site has it.
- The preview address contains a Wix account name. Never put it in a PR, issue, commit or workflow log.
- `.github/workflows/release.yml` publishes `main` when the repository variable `WIX_AUTO_DEPLOY` is `true`.

## Architecture

- `src/app`: routes. `page.tsx` (home), `shop` (whole shop) and `shop/[category]` (one page per Wix category, `/shop/<slug>`; the old `/shop?cat=<slug>` redirects there for good), `[slug]` (product), `cart`, `deals`, `contact`, `gift-vouchers`, `login`, `profile`, `orders/[id]`, `success`, `return-policy`, `api/*` (contact, delivery, login-check), plus `sitemap.ts` and `robots.ts`.
- `src/lib/categoryPages.ts` loads categories from the Catalog V3 categories query (it needs `fields: ["DESCRIPTION"]` to return descriptions) and reads each category's SEO title and description. `src/lib/siteMenu.ts` builds the home row and menus from the same categories; Casio's Men and Women pages are named in `BRAND_PAGES`.
- `src/components/CategoryRow.tsx`: the home category row. On a phone it is a scroll-snap strip, and each entry's place comes from the `--phone-order` CSS variable (`phoneOrder` in `siteMenu.ts`); a computer ignores it.
- `src/lib/wixClientServer.ts`: server-side Wix client. Reads the visitor `refreshToken` cookie. `src/context/wixContext.tsx`: browser-side Wix client, same cookie.
- `src/middleware.ts`: issues a Wix visitor token and sets the `refreshToken` cookie (30 days) when none exists. Its `matcher` skips static files and pictures, and a Wix outage must never fail a page.
- `src/hooks/useCartStore.ts`: Zustand cart state over the Wix current-cart API. The Stores app ID sent with each cart line is the fixed `STORES_APP_ID` in `src/lib/wixApps.ts`, not an environment setting.
- `src/lib/homeProducts.ts` builds the home page product sections.
- Delivery: `src/app/api/delivery/route.ts` and `src/lib/deliveryService.ts` add one custom cart line "Delivery: <area>" using the admin token. Delivery is free from Ksh 10,000 of goods (`FREE_DELIVERY_FROM` in `src/lib/delivery.ts`, summed in whole cents from Cart V2 `pricing.totalPrice`); the cart page and pop-up re-price the fee when the basket crosses that line (`src/lib/feeSync.ts`).
- Gift vouchers are never created by the site. `/gift-vouchers` collects the request and hands it to WhatsApp; staff issue the card in the Wix dashboard (Gift Card Sales) after payment is confirmed.
- Checkout hands off to a Wix-hosted page through a redirect session. Return URLs use `SITE_URL` from `src/lib/site.ts`.
- Remote images are allow-listed in `next.config.mjs`.

## Environment & Secrets

Set in `.env.local` locally. Hosted, the public values are written into the build by `scripts/wix-build.mjs`; for the secret see Building for the Workers runtime. Never commit values. Nothing is checked at boot. `NEXT_PUBLIC_WIX_CLIENT_ID` is read with a `!` assertion, so a missing value fails at request time. `WIX_CLIENT_SECRET` is checked by `adminConfigured()` in `src/lib/wixAdmin.ts`, which switches the features that need it off without an error.

| Variable | Required | Used for | When missing |
|---|---|---|---|
| `NEXT_PUBLIC_WIX_CLIENT_ID` | yes | Wix OAuth client for visitor and member sessions (middleware, server, browser) | Wix auth fails with "Failed to fetch tokens from OAuth API: Bad Request, invalid_request". `next build` fails while prerendering `/`. |
| `FEATURED_PRODUCTS_CATEGORY_ID` | no | Public Wix category ID for the homepage's Customer Favourites row, in the shop's manual order. `scripts/wix-build.mjs` sets it for Wix builds. | The row is omitted. |
| `SITE_ENV` | no | `production` or `preview`, set by `scripts/wix-build.mjs`. Production turns Google Tag Manager on and keeps error causes out of API answers; preview adds a no-index header. | Tag Manager is off and API answers include error causes. |
| `WIX_API_KEY` | for auto-release | GitHub secret of the `Production` environment. Lets the release workflow sign in to Wix. | The release workflow stops at sign-in. |
| `WIX_CLIENT_SECRET` | yes, for a live release (delivery fee and contact form) | Server-only secret of the project's Wix OAuth client, used with `NEXT_PUBLIC_WIX_CLIENT_ID` for the `client_credentials` grant, so the server can add the delivery fee as a custom cart item and send contact-form messages. Source: https://dev.wix.com/docs/go-headless/authentication/admin/make-admin-api-calls-with-client-credentials | A live build stops. Running without it, no delivery fee is added to the cart, the delivery-fee endpoint answers 503, and the contact form reports itself unavailable. Never prefix with `NEXT_PUBLIC_`, never log it, never commit it. |

`NEXT_PUBLIC_*` values are inlined into the browser bundle by design. The Wix client ID is a public identifier, not a secret.

## Enforced conventions (tests fail if broken)

- Brand palette is navy and gold. No pink, purple, rose, fuchsia or the template's `lama` colours (`src/noPink.test.ts`). Red is allowed only for errors and remove actions.
- No emoji in source, SVG, JSON or `public` files. Use drawn icons from `src/components/icons.tsx` / `NavIcons.tsx` (`src/noEmoji.test.ts`). ©, ® and ™ are allowed.
- One listing page for all categories: `/shop` and `/shop/<category>`. `/list` redirects permanently to `/shop`; do not add `src/app/list` (`src/oneCategoryPage.test.ts`).
- Server-only code stays server-only (`src/lib/serverOnly.test.ts`).
- Each lib and component has a co-located `*.test.ts(x)`. Add or update tests with every behaviour change.

## Audience

- Shoppers are mostly on mobile, often on limited or unstable bandwidth in Kenya. Keep pages light: optimise images, avoid heavy client-side JS and new animation libraries, keep fallbacks for failed requests.
- Prices and delivery are in KES. Delivery rates and fees live in `src/lib/delivery*.ts` and `feeSync.ts`.

## Working rules

- Prefer simple, reliable solutions over clever ones.
- State assumptions instead of asking when a sensible default exists.
- Never commit secrets or Wix keys. Hosted secrets belong in GitHub secrets or the operator's shell.
- Do not make design or visual changes that were not asked for. If a request implies one, say so in the PR.
- Keep PR summaries short enough for a non-technical owner: what changed, what to look at on the preview, anything to check.
- The repo is public. No personal names of the owner, staff or customers in code, commits, PRs or product text; say "the shop" or "the owner".
- New Wix products are created hidden. The owner publishes them.

## Wix changes need a doc first

Before any change that touches Wix (API, SDK, domain, DNS, email, checkout, catalog), read the matching Wix doc and cite its URL in the plan or PR. Check the site's Stores catalog version first: the live store is V3, and parts of the code use V1 modules.

## Design

No design-system document exists in this repo yet. Brand values: navy `#1E2235`, gold `#FFC516`, off-white `#FAF7F0`. Text is Jost; section titles are Cormorant Garamond. The original logo is never recoloured or redrawn.

Do not put the light gold on white as text: it fails contrast (about 2 to 1). Use navy, which the dark theme turns light by itself. Do not use a plain `bg-white` class on something that must stay clear in the dark theme: the dark theme turns it into a grey box.

## Read Before Touching This

### Install with `--ignore-scripts`

This is third-party code taken over from another developer. Install with `npm ci --ignore-scripts` and review `package.json` changes before running a build.

### Wix packages are unpinned

`@wix/sdk`, `@wix/stores`, `@wix/ecom` and `@wix/redirects` are set to `latest` in `package.json`. The lockfile pins what is installed, so a lockfile change can change SDK behaviour with no code change. Do not run `npm update` or regenerate the lockfile casually.

### Some Wix errors are only logged

When the category lookup fails, `ProductList` logs it and falls back to the id it was given; a failed product search shows "We could not load the products right now". The cart store logs and drops errors, so a broken Wix connection can look like a cart that does nothing. Check server and browser logs, not just the rendered page.

### Building for the Workers runtime

`npm run build:wix:preview` and `build:wix:live` build the site into `dist-wix/`, which `wix.config.json` points the Wix CLI at. Wix does not pass build settings to the running site, so they are inlined through `env` in `next.config.mjs`. OpenNext also writes anything in `.env` files into the server file: `scripts/wix-guard.mjs` stops the build if that would include more than public values. `scripts/wix-bundle.mjs` patches the bundle for Wix hosting. Never commit `dist-wix/`.

`WIX_CLIENT_SECRET`: Wix gave previews this key but not the live site (1 January 2027). When it is set in the shell, the build writes it into the server file, which visitors cannot download. A live build refuses to run without it.

On 1 January 2027 a release cleared the Wix OAuth app's redirect list. Check it after each release and add `/login/callback` and `/login` for the live domain back (fields: https://dev.wix.com/docs/api-reference/business-management/headless/skills/manage-oauth-apps). Without them sign-in falls back to an older method. Never run `wix release` on its own: it publishes whatever was built last.
