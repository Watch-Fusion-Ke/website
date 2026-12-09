import { expect, it, vi } from "vitest";

const sdk = vi.hoisted(() => ({ createClient: vi.fn((options) => options), OAuthStrategy: vi.fn((options) => options) }));
vi.mock("@wix/sdk", () => sdk);
vi.mock("@wix/stores", () => ({ products: {} }));
vi.mock("next/headers", () => ({ cookies: () => { throw new Error("No shopper cookies in public feed"); } }));

import { wixCatalogClient } from "@/lib/wixCatalogClient";

it("creates a visitor-only product client without tokens or shopper cookies", () => {
  wixCatalogClient();
  expect(sdk.OAuthStrategy).toHaveBeenCalledWith({ clientId: process.env.NEXT_PUBLIC_WIX_CLIENT_ID });
  expect(sdk.createClient).toHaveBeenCalledWith({ modules: { products: {} }, auth: { clientId: process.env.NEXT_PUBLIC_WIX_CLIENT_ID } });
});
