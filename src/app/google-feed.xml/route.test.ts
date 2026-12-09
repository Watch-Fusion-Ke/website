import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ calls: 0, failProducts: false, failNext: false, failCategories: false }));
vi.mock("@/lib/wixCatalogClient", () => ({ wixCatalogClient: () => ({
  products: { queryProducts: () => ({ limit: () => ({ find: async () => {
    state.calls++;
    if (state.failProducts) throw new Error("Wix down");
    return { items: [{ _id: "a", slug: "watch", name: "Casio Watch", price: { price: 3500 }, stock: { inStock: true },
      media: { mainMedia: { image: { url: "https://images.example/a.jpg" } } } }],
      hasNext: () => state.failNext, next: async () => { throw new Error("Next page down"); } };
  } }) }) },
  fetchWithAuth: async () => state.failCategories ? new Response(null, { status: 503 }) : Response.json({ categories: [] }),
}) }));
vi.mock("next/headers", () => ({ cookies: () => { throw new Error("Feed must not read cookies"); } }));

import { GET, dynamic, revalidate } from "@/app/google-feed.xml/route";

beforeEach(() => {
  state.calls = 0; state.failProducts = false; state.failNext = false; state.failCategories = false;
});

describe("public Merchant feed", () => {
  it("serves XML without a cookie and allows successful responses to be cached for an hour without stale serving", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/xml; charset=utf-8");
    expect(response.headers.get("cache-control")).toContain("s-maxage=3600");
    expect(response.headers.get("cache-control")).toContain("must-revalidate");
    expect(response.headers.get("vercel-cdn-cache-control")).toBe("public, s-maxage=3600, must-revalidate");
    expect(response.headers.get("cache-control")).not.toMatch(/stale-while-revalidate|stale-if-error/);
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(revalidate).toBe(3600);
    expect(dynamic).toBe("force-dynamic");
    expect(await response.text()).toContain("<g:id>a</g:id>");
    expect(state.calls).toBe(1);
  });

  it.each(["failProducts", "failNext", "failCategories"] as const)("returns an uncached 503 with no body for %s", async (failure) => {
    // A refresh after an earlier success must expose the outage, never silently serve the old feed.
    expect((await GET()).status).toBe(200);
    state[failure] = true;
    const response = await GET();
    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("vercel-cdn-cache-control")).toBe("no-store");
    expect(await response.text()).toBe("");
    state[failure] = false;
    expect((await GET()).status).toBe(200);
  });
});
