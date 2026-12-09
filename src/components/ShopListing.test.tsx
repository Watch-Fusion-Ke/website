import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import ShopListing from "./ShopListing";

vi.mock("@/lib/wixClientServer", () => ({ wixClientServer: async () => ({ fetchWithAuth: async () => Response.json({ products: [] }) }) }));
vi.mock("@/components/ProductList", () => ({ default: () => <div>Products</div> }));
vi.mock("@/components/Filter", () => ({ default: () => null }));
vi.mock("@/components/CategoryChips", () => ({ default: () => null }));

describe("ShopListing model references", () => {
  const category = { id: "naviforce", name: "Naviforce", slug: "naviforce-watches-kenya", description: "Watches in Kenya.\n\nOur NF8032 watches.", seoTitle: null, seoDescription: null };

  it("links the category's named model below the products", async () => {
    const html = renderToStaticMarkup(await ShopListing({ category, categories: [category], searchParams: {} }));
    expect(html).toContain('href="/naviforce-nf8032"');
    expect(html.indexOf("Products")).toBeLessThan(html.indexOf("About our Naviforce"));
  });

  it("omits category copy and model links from filtered name searches", async () => {
    const html = renderToStaticMarkup(await ShopListing({ category, categories: [category], searchParams: { name: "Casio" } }));
    expect(html).not.toContain('href="/naviforce-nf8032"');
  });
});
