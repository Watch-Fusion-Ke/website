import { describe, expect, it, vi } from "vitest";
import { loadCatalogProducts } from "@/lib/catalogProducts";

type Page = { items: { slug: string; visible?: boolean }[]; hasNext: () => boolean; next: () => Promise<Page> };

describe("shared sitemap/feed product paging", () => {
  it("reads every page, skips missing slugs and hidden products, and deduplicates canonical URLs", async () => {
    const next = vi.fn(async (): Promise<Page> => ({ items: [{ slug: "b" }, { slug: "a" }], hasNext: () => false, next }));
    const find = vi.fn(async () => ({
      items: [{ slug: "a" }, { slug: "" }, { slug: "hidden", visible: false }], hasNext: () => true, next,
    }));
    const limit = vi.fn(() => ({ find }));
    expect(await loadCatalogProducts({ queryProducts: () => ({ limit }) })).toEqual([{ slug: "a" }, { slug: "b" }]);
    expect(limit).toHaveBeenCalledWith(100);
    expect(find).toHaveBeenCalledWith();
    expect(next).toHaveBeenCalledTimes(1);
  });

  it("propagates a later-page failure instead of returning a partial catalogue", async () => {
    await expect(loadCatalogProducts({ queryProducts: () => ({ limit: () => ({ find: async () => ({
      items: [{ slug: "a" }], hasNext: () => true, next: async () => { throw new Error("Wix down"); },
    }) }) }) })).rejects.toThrow("Wix down");
  });

  it("throws if the paging safety limit would omit products", async () => {
    const next = vi.fn(async (): Promise<Page> => ({ items: [{ slug: "a" }], hasNext: () => true, next }));
    await expect(loadCatalogProducts({ queryProducts: () => ({ limit: () => ({ find: next }) }) })).rejects.toThrow("paging limit");
    expect(next).toHaveBeenCalledTimes(20);
  });
});
