import { describe, expect, it } from "vitest";
import { loadHomeProducts } from "./homeProducts";
import { CATEGORIES_QUERY_URL } from "./categoryPages";
import { buildSearchBody, listProducts, type FetchLike } from "./storeProducts";

const product = (id: string, sale = false) => ({
  id, slug: id, name: id,
  actualPriceRange: { minValue: { amount: "1000" }, maxValue: { amount: "1000" } },
  ...(sale ? { compareAtPriceRange: { minValue: { amount: "2000" } } } : {}),
});

function catalog(options: { missing?: boolean; failCategories?: boolean; noDeals?: boolean } = {}) {
  const requests: any[] = [];
  const fetchLike: FetchLike = async (url, init) => {
    const body = JSON.parse(String(init?.body));
    requests.push({ url, body });
    if (url === CATEGORIES_QUERY_URL) {
      if (options.failCategories) throw new Error("offline");
      return Response.json({ categories: options.missing ? [] : [{ id: "christmas", name: "Christmas Gifts", slug: "christmas-gift-packages" }] });
    }
    const filter = JSON.stringify(body.search.filter);
    const products = filter.includes('"featured"')
      ? [product("gift-0"), ...Array.from({ length: 10 }, (_, i) => product(`featured-${i}`))]
      : filter.includes("directCategoriesInfo")
      ? Array.from({ length: 11 }, (_, i) => product(`gift-${i}`))
      : filter.includes("compareAtPriceRange")
        ? options.noDeals ? [] : [product("offer", true), product("regular")]
        : [product("gift-0"), ...Array.from({ length: 12 }, (_, i) => product(`new-${i}`))];
    return Response.json({ products });
  };
  return { fetchLike, requests };
}

describe("seasonal homepage products", () => {
  it("restores the configured favourites in manual order and avoids earlier products", async () => {
    const { fetchLike, requests } = catalog();
    const sections = await loadHomeProducts(fetchLike, " featured ");
    expect(sections.map((s) => s.title)).toEqual(["Wrapped with Love", "New Arrivals", "Customer Favourites", "Deals"]);
    expect(sections[2].items.map((p) => p.id)).toEqual(Array.from({ length: 8 }, (_, i) => `featured-${i}`));
    expect(requests[2].body.search.sort[0].selectItemsBy).toEqual([{ "directCategoriesInfo.categories.id": "featured" }]);
    expect((await loadHomeProducts(fetchLike, " ")).some((s) => s.title === "Customer Favourites")).toBe(false);
  });

  it("shows Wrapped with Love under the banner in manual order, then arrivals, then deals", async () => {
    const { fetchLike, requests } = catalog();
    const sections = await loadHomeProducts(fetchLike);
    expect(sections.map((s) => s.title)).toEqual(["Wrapped with Love", "New Arrivals", "Deals"]);
    expect(sections.map((s) => s.items.length)).toEqual([8, 12, 1]);
    expect(sections[0].items[0].id).toBe("gift-0");
    // A newest product that is also a featured gift stays in New Arrivals.
    expect(sections[1].items[0].id).toBe("gift-0");
    expect(sections[2].items[0].discountPercent).toBe(50);
    expect(requests[1].body.search.sort).toEqual([{
      selectItemsBy: [{ "directCategoriesInfo.categories.id": "christmas" }],
      fieldName: "directCategoriesInfo.categories.index", order: "ASC",
    }]);
    expect(requests[2].body.search.sort).toEqual([{ fieldName: "createdDate", order: "DESC" }]);
    for (const { body } of requests.slice(1)) {
      expect(body.search.filter.$and).toContainEqual({ "inventory.availabilityStatus": { $in: ["IN_STOCK", "PARTIALLY_OUT_OF_STOCK"] } });
      expect(body.search.filter.$and).toContainEqual({ visible: { $eq: true } });
    }
  });

  it("never queries an unfiltered gift selection when the category is missing", async () => {
    const { fetchLike, requests } = catalog({ missing: true, noDeals: true });
    expect((await loadHomeProducts(fetchLike)).map((s) => s.title)).toEqual(["New Arrivals"]);
    expect(requests).toHaveLength(3);
  });

  it("keeps other sections when category lookup fails and reports the failure", async () => {
    const { fetchLike } = catalog({ failCategories: true });
    const sections = await loadHomeProducts(fetchLike);
    expect(sections[0]).toMatchObject({ title: "Wrapped with Love", failed: true, items: [] });
    expect(sections[1].items).toHaveLength(12);
  });

  it("distinguishes a failed product request from an empty collection", async () => {
    const sections = await loadHomeProducts(async () => { throw new Error("offline"); });
    expect(sections).toHaveLength(3);
    expect(sections.every((s) => s.failed)).toBe(true);
  });

  it("keeps a small collection full even when it overlaps an earlier section", async () => {
    const page = await listProducts(async () => Response.json({ products: [product("shared"), product("other")] }), { limit: 8, excludeIds: ["shared"] });
    expect(page.items.map((p) => p.id)).toEqual(["shared", "other"]);
  });

  it("leaves the existing shop's default sorting and stock filters alone", () => {
    expect(buildSearchBody({}).search.filter).toBeUndefined();
    expect(buildSearchBody({}).search.sort).toBeUndefined();
  });
});
