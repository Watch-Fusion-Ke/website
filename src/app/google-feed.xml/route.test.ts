import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Next normally installs this Node runtime global before loading next/cache.
vi.hoisted(() => Object.assign(globalThis, { AsyncLocalStorage: require("node:async_hooks").AsyncLocalStorage }));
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

const entries = new Map<string, { revalidate: number }>();
beforeEach(() => {
  entries.clear();
  state.calls = 0; state.failProducts = false; state.failNext = false; state.failCategories = false;
  vi.stubGlobal("__incrementalCache", {
    fetchCacheKey: async (key: string) => key,
    get: async (key: string) => entries.has(key) ? { value: entries.get(key), isStale: false } : null,
    set: async (key: string, value: { revalidate: number }) => { entries.set(key, value); },
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("public Merchant feed", () => {
  it("serves XML without a cookie and caches successful responses for an hour", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/xml; charset=utf-8");
    expect(response.headers.get("cache-control")).toContain("s-maxage=3600");
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(revalidate).toBe(3600);
    expect(dynamic).toBe("force-dynamic");
    expect(await response.text()).toContain("<g:id>a</g:id>");
    expect(Array.from(entries.values())[0].revalidate).toBe(3600);
    state.failProducts = true;
    expect((await GET()).status).toBe(200);
    expect(state.calls).toBe(1);
  });

  it.each(["failProducts", "failNext", "failCategories"] as const)("returns an uncached 503 with no body for %s", async (failure) => {
    state[failure] = true;
    const response = await GET();
    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.text()).toBe("");
    expect(entries.size).toBe(0);
    state[failure] = false;
    expect((await GET()).status).toBe(200);
  });
});
