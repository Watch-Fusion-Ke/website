import { describe, expect, it } from "vitest";
import { assertOnlyPublicValues } from "../../scripts/wix-guard.mjs";

describe("the Wix build's check on values written into the server file", () => {
  it("accepts the values that are public anyway", () => {
    expect(() =>
      assertOnlyPublicValues({ production: { NEXT_PUBLIC_WIX_CLIENT_ID: "id", SITE_ENV: "preview" }, development: {}, test: {} })
    ).not.toThrow();
  });

  it("stops the build when a secret would be shipped, naming it without showing it", () => {
    const baked = { production: { WIX_CLIENT_SECRET: "s3cret-value" } };
    expect(() => assertOnlyPublicValues(baked)).toThrow(/WIX_CLIENT_SECRET/);
    expect(() => assertOnlyPublicValues(baked)).not.toThrow(/s3cret-value/);
  });

  it("stops the build for any other unexpected value, in any mode", () => {
    expect(() => assertOnlyPublicValues({ production: {}, development: { SOMETHING_ELSE: "x" } })).toThrow(/SOMETHING_ELSE/);
  });
});
