# Watch Fusion Kenya

The online shop. Next.js storefront on Wix: products, cart and checkout live in the shop's Wix site, and this repository is the front end. It is hosted by Wix.

## Run it on your computer

```bash
npm ci --ignore-scripts
npm run dev
```

The values it needs are listed in `AGENTS.md`. Open http://localhost:3000.

## Check and publish

- `npm test`, `npm run lint`, `npm run typecheck`: the checks every pull request must pass.
- `npm run preview:wix`: a preview link on Wix. It does not change the live shop.
- `npm run release:wix`: publishes the live shop.

How a change reaches the live shop is described in `docs/branching.md`.
