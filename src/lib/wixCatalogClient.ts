import { createClient, OAuthStrategy } from "@wix/sdk";
import { products } from "@wix/stores";

// Public catalogue reads must not depend on a shopper's cookies or use admin credentials.
export const wixCatalogClient = () => createClient({
  modules: { products },
  auth: OAuthStrategy({ clientId: process.env.NEXT_PUBLIC_WIX_CLIENT_ID! }),
});
