import type { products } from "@wix/stores";
import { describe, expect, it } from "vitest";
import { googleFeed, googleFeedItem } from "@/lib/googleFeed";
import { productJsonLd, productSeoOf } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const product = (patch: Partial<products.Product> = {}): products.Product => ({
  _id: "wix-product-id", slug: "casio-watch", name: "Casio Watch", visible: true,
  description: "<p>A watch &amp; gift.</p>", price: { price: 3500, discountedPrice: 3500 },
  media: { mainMedia: { image: { url: "https://images.example/watch.jpg" } } },
  stock: { inStock: true }, ...patch,
});
const value = (item: string, name: string) => item.match(new RegExp(`<g:${name}>(.*?)</g:${name}>`))?.[1];

describe("Merchant feed items", () => {
  it("escapes ampersands, angle brackets and quotes in text and URLs", () => {
    const item = googleFeedItem(product({ name: 'Casio & "Gold" < 10 > 5\'s', slug: 'watch?a=1&b="2"' }))!;
    expect(value(item, "title")).toBe("Casio &amp; &quot;Gold&quot; &lt; 10 &gt; 5&apos;s");
    expect(value(item, "link")).toContain("watch?a=1&amp;b=&quot;2&quot;");
  });

  it("strips HTML and decodes named and numeric entities before XML escaping", () => {
    const item = googleFeedItem(product({ description: '<p>Steel &amp; gold</p><ul><li>It&#39;s &quot;new&quot;</li><li>Water&#x2011;resistant &lt; 50m</li></ul>' }))!;
    expect(value(item, "description")).toBe("Steel &amp; gold It&apos;s &quot;new&quot; Water‑resistant &lt; 50m");
    expect(item).not.toMatch(/<p>|<li>|&amp;amp;/);
  });

  it("limits plain titles to 150 and descriptions to 5000 characters", () => {
    const item = googleFeedItem(product({ name: "a".repeat(160), description: `<p>${"b".repeat(5100)}</p>` }))!;
    expect(value(item, "title")).toHaveLength(150);
    expect(value(item, "description")).toHaveLength(5000);
  });

  it("decodes the full named-entity set once and preserves supplementary Unicode characters", () => {
    const item = googleFeedItem(product({ name: "Caf&eacute; &CounterClockwiseContourIntegral; &amp;lt;",
      description: "&#x10400;".repeat(5001) }))!;
    expect(value(item, "title")).toBe("Café ∳ &amp;lt;");
    expect(Array.from(value(item, "description")!)).toHaveLength(5000);
    expect(value(item, "description")).toBe("\u{10400}".repeat(5000));
  });

  it.each([undefined, 3500, 4000, 0, -1, NaN])("omits sale price when discounted price is %s", (discountedPrice) => {
    const p = product({ price: { price: 3500, discountedPrice } });
    expect(googleFeedItem(p)).not.toContain("g:sale_price");
    expect(productJsonLd(productSeoOf(p)).offers?.price).toBe(3500);
  });

  it("keeps full price and lower sale price in KES with two decimal places", () => {
    const item = googleFeedItem(product({ price: { price: 3500, discountedPrice: 2999.5 } }))!;
    expect(value(item, "price")).toBe("3500.00 KES");
    expect(value(item, "sale_price")).toBe("2999.50 KES");
  });

  it.each([
    { slug: "" }, { slug: undefined }, { _id: undefined }, { visible: false },
    { price: undefined }, { price: {} }, { price: { price: 0 } }, { price: { price: NaN } },
    { price: { price: -1 } }, { price: { discountedPrice: 2500 } },
    { media: undefined }, { media: { items: [] } },
    { media: { mainMedia: { image: { url: "http://images.example/a.jpg" } } } },
  ] satisfies Partial<products.Product>[]) ("skips an ineligible product: %j", (patch) => {
    expect(googleFeedItem(product(patch))).toBeNull();
  });

  it("includes out-of-stock items, using the same offer and inferred brand as JSON-LD", () => {
    const p = product({ stock: { inStock: false }, price: { price: 3500, discountedPrice: 3000 } });
    const data = productJsonLd(productSeoOf(p));
    const item = googleFeedItem(p)!;
    expect(value(item, "availability")).toBe("out_of_stock");
    expect(value(item, "link")).toBe(data.url);
    expect(value(item, "sale_price")).toBe(`${data.offers!.price!.toFixed(2)} KES`);
    expect(value(item, "brand")).toBe(data.brand!.name);
    expect(value(item, "image_link")).toBe(data.image![0]);
  });

  it("uses the opening product price for options and the stable Wix ID, never a variant ID or SKU", () => {
    const item = googleFeedItem(product({ sku: "changing-sku", productOptions: [{ name: "Colour" }],
      variants: [{ _id: "variant-id", variant: { priceData: { price: 7000 } } }] }))!;
    expect(value(item, "id")).toBe("wix-product-id");
    expect(value(item, "price")).toBe("3500.00 KES");
    expect(value(item, "availability")).toBe("in_stock");
    expect(item).not.toContain("item_group_id");
  });

  it("agrees with the page and JSON-LD when the cheapest option differs from the base price", () => {
    const p = product({ price: { price: 9000, discountedPrice: 8000 }, productOptions: [{ name: "Set" }], variants: [
      { variant: { priceData: { price: 5000, discountedPrice: 4000 } } },
      { variant: { priceData: { price: 3500, discountedPrice: 3000 } } },
    ] });
    const item = googleFeedItem(p)!;
    expect(value(item, "price")).toBe("3500.00 KES");
    expect(value(item, "sale_price")).toBe("3000.00 KES");
    expect(productJsonLd(productSeoOf(p)).offers?.price).toBe(3000);
  });

  it.each(["<p><br></p>", "   "])("uses the page fallback for an empty description: %s", (description) => {
    const p = product({ description });
    expect(value(googleFeedItem(p)!, "description")).toBe(productJsonLd(productSeoOf(p)).description);
  });

  it("keeps up to ten additional HTTPS images, removes duplicates and agrees with JSON-LD's gallery", () => {
    const urls = Array.from({ length: 15 }, (_, i) => `https://images.example/${i}.jpg`);
    const item = googleFeedItem(product({ media: { items: [...urls, urls[0]].map((url) => ({ image: { url } })) } }))!;
    expect(value(item, "image_link")).toBe(urls[0]);
    expect(item.match(/<g:additional_image_link>/g)).toHaveLength(10);
    expect(item).not.toContain(urls[11]);
  });

  it("uses an entered brand and Wix category names without making a SKU into an identifier", () => {
    const item = googleFeedItem(product({ brand: "Custom & Co", collectionIds: ["c", "all"], sku: "ABC" }), [
      { id: "all", slug: "all-products", name: "All Products", description: "", seoTitle: null, seoDescription: null },
      { id: "c", slug: "watches", name: "Men & Women", description: "", seoTitle: null, seoDescription: null },
    ])!;
    expect(value(item, "brand")).toBe("Custom &amp; Co");
    expect(value(item, "identifier_exists")).toBe("no");
    expect(value(item, "google_product_category")).toBe("201");
    expect(value(item, "product_type")).toBe("Men &amp; Women");
    expect(item).not.toContain("All Products");
  });

  it("does not invent a brand and uses the page description fallback when none is entered", () => {
    const p = product({ name: "Gift Box", description: null });
    const item = googleFeedItem(p)!;
    expect(item).not.toContain("g:brand");
    expect(value(item, "description")).toBe(productJsonLd(productSeoOf(p)).description);
  });

  it("uses the assigned All Products category when Wix has no more specific category", () => {
    const item = googleFeedItem(product({ collectionIds: ["all"] }), [
      { id: "all", slug: "all-products", name: "All Products", description: "", seoTitle: null, seoDescription: null },
    ])!;
    expect(value(item, "product_type")).toBe("All Products");
  });

  it("removes invalid XML control characters", () => {
    expect(googleFeedItem(product({ name: "Watch\u0001" }))).not.toContain("\u0001");
  });
});

it("builds an RSS 2.0 channel with the Google namespace and only eligible products", () => {
  const feed = googleFeed([product(), product({ slug: "" })]);
  expect(feed).toContain('<?xml version="1.0" encoding="UTF-8"?>');
  expect(feed).toContain('<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">');
  expect(feed).toContain(`<title>${SITE_NAME}</title>`);
  expect(feed).toContain(`<link>${SITE_URL}</link>`);
  expect(feed.match(/<item>/g)).toHaveLength(1);
  expect(feed).not.toMatch(/g:shipping|g:return/);
});
