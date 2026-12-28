import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import HomeProducts from "./HomeProducts";
import { loadHomeProducts } from "@/lib/homeProducts";

vi.mock("@/lib/homeProducts", () => ({ loadHomeProducts: vi.fn() }));
vi.mock("@/lib/wixClientServer", () => ({ wixClientServer: async () => ({ fetchWithAuth: vi.fn() }) }));
vi.mock("@/components/ProductCard", () => ({ default: ({ product }: { product: { slug: string; name: string } }) => <a href={`/${product.slug}`}>{product.name}</a> }));

afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe("HomeProducts", () => {
  it("uses the configured collection and renders named product links", async () => {
    vi.stubEnv("FEATURED_PRODUCTS_CATEGORY_ID", "featured");
    vi.mocked(loadHomeProducts).mockResolvedValue([{ title: "Customer Favourites", href: "/shop", linkText: "Shop all watches and gifts", items: [
      { id: "9214", slug: "naviforce-9214", name: "Naviforce 9214", imageUrl: null, hoverImageUrl: null, priceLabel: "KES 3,000", compareAtLabel: null, discountPercent: null, ribbons: [] },
    ] }]);
    const html = renderToStaticMarkup(<>{await HomeProducts()}</>);
    expect(loadHomeProducts).toHaveBeenCalledWith(expect.any(Function), "featured");
    expect(html).toContain('aria-label="Customer Favourites"');
    expect(html).toContain('href="/naviforce-9214"');
    expect(html).toContain("Naviforce 9214");
  });

  it("reports a failed section without suggesting that it has no products", async () => {
    vi.mocked(loadHomeProducts).mockResolvedValue([{ title: "Customer Favourites", href: "/shop", linkText: "Shop all watches and gifts", items: [], failed: true }]);
    const html = renderToStaticMarkup(<>{await HomeProducts()}</>);
    expect(html).toContain('role="status"');
    expect(html).toContain("We could not load these products");
  });

  it("keeps only the first section close under the banner on a phone", async () => {
    const section = { href: "/shop", linkText: "Shop", items: [] };
    vi.mocked(loadHomeProducts).mockResolvedValue([{ ...section, title: "Wrapped with Love" }, { ...section, title: "New Arrivals" }]);
    const html = renderToStaticMarkup(<>{await HomeProducts()}</>);
    expect(html).toMatch(/aria-label="Wrapped with Love" class="mt-5 /);
    expect(html).toMatch(/aria-label="New Arrivals" class="mt-10 /);
  });
});
