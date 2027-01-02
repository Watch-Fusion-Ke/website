import { afterEach, describe, expect, it, vi } from "vitest";
import nextConfig from "../../next.config.mjs";

describe("search engines and previews", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("tells them not to list a preview", async () => {
    vi.stubEnv("SITE_ENV", "preview");
    expect(await nextConfig.headers!()).toEqual([
      { source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ]);
  });

  it("adds no such header to the live shop", async () => {
    vi.stubEnv("SITE_ENV", "production");
    expect(await nextConfig.headers!()).toEqual([]);
  });
});
