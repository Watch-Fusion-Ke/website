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

const result = spawnSync("npm", ["run", "build:wix"], {
  stdio: "inherit",
  env: {
    FEATURED_PRODUCTS_CATEGORY_ID,
    ...process.env,
    NEXT_PUBLIC_WIX_CLIENT_ID: appId,
    SITE_ENV: target,
  },
});
process.exit(result.status ?? 1);
