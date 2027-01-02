// Builds the shop for Wix hosting, as a preview or for the live site.
// Usage: node scripts/wix-build.mjs preview|production
// Afterwards `wix preview` or `wix release` uploads dist-wix/, as set in wix.config.json.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const target = process.argv[2];
if (target !== "preview" && target !== "production") {
  console.error("Usage: node scripts/wix-build.mjs preview|production");
  process.exit(2);
}

// Public identifiers. The app ID in wix.config.json is the Wix client ID of the hosted site.
const { appId } = JSON.parse(readFileSync("wix.config.json", "utf8"));
const FEATURED_PRODUCTS_CATEGORY_ID = "e13a1031-1747-bffd-b847-56c1ee9a1b07";

// Wix gives a preview the server key but, as seen on 1 January 2027, not the live site. The bundle step writes it into
// the server file, so a live build without it would switch the delivery fee and the contact form off.
if (target === "production" && !process.env.WIX_CLIENT_SECRET) {
  console.error("WIX_CLIENT_SECRET is not set in the shell. See docs/branching.md, Releasing.");
  process.exit(1);
}

const result = spawnSync("npm run build:wix", {
  shell: true,
  stdio: "inherit",
  env: {
    FEATURED_PRODUCTS_CATEGORY_ID,
    ...process.env,
    NEXT_PUBLIC_WIX_CLIENT_ID: appId,
    SITE_ENV: target,
  },
});
process.exit(result.status ?? 1);
