import type { products } from "@wix/stores";
import { ALL_PRODUCTS_SLUG, type CategoryPage } from "@/lib/categoryPages";
import { plainText, productJsonLd, productSeoOf } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { openingProductPrice } from "@/lib/productPrice";

// Watch Fusion's catalogue: Apparel & Accessories > Jewelry > Watches.
export const GOOGLE_PRODUCT_CATEGORY = "201";

const xml = (value: string) => value
  // XML 1.0 cannot represent these control characters, even as entities.
  .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const tag = (name: string, value: string) => `<${name}>${xml(value)}</${name}>`;
const limitedText = (value: string, max: number) => Array.from(value).slice(0, max).join("");
const httpsImage = (value: string) => {
  try { return new URL(value).protocol === "https:"; } catch { return false; }
};

export function googleFeedItem(product: products.Product, categories: CategoryPage[] = []): string | null {
  if (!product._id || !product.slug || product.visible === false) return null;
  const data = productJsonLd(productSeoOf(product));
  const openingPrice = openingProductPrice(product);
  const price = openingPrice.price;
  if (price == null || !Number.isFinite(price) || price <= 0 || !data.offers) return null;
  const images = Array.from(new Set(data.image ?? [])).filter(httpsImage).slice(0, 11);
  if (!images.length) return null;
  const discounted = openingPrice.discountedPrice;
  const sale = discounted != null && Number.isFinite(discounted) && discounted > 0 && discounted < price;
  const assignedCategories = categories.filter((category) => product.collectionIds?.includes(category.id));
  const specificCategories = assignedCategories.filter((category) => category.slug !== ALL_PRODUCTS_SLUG);
  const productTypes = specificCategories.length ? specificCategories : assignedCategories;
  return `<item>\n${[
    tag("g:id", product._id),
    tag("g:title", limitedText(plainText(data.name), 150)),
    tag("g:description", limitedText(plainText(product.description) || plainText(data.description), 5000)),
    tag("g:link", data.url),
    tag("g:image_link", images[0]),
    ...images.slice(1).map((url) => tag("g:additional_image_link", url)),
    tag("g:price", `${price.toFixed(2)} KES`),
    ...(sale ? [tag("g:sale_price", `${discounted.toFixed(2)} KES`)] : []),
    tag("g:availability", data.offers.availability === "https://schema.org/InStock" ? "in_stock" : "out_of_stock"),
    tag("g:condition", "new"),
    ...(data.brand ? [tag("g:brand", data.brand.name)] : []),
    // The storefront's product schema has neither GTIN nor MPN; a SKU is not either identifier.
    tag("g:identifier_exists", "no"),
    tag("g:google_product_category", GOOGLE_PRODUCT_CATEGORY),
    ...productTypes.map((category) => tag("g:product_type", plainText(category.name))),
  ].join("\n")}\n</item>`;
}

export function googleFeed(products: products.Product[], categories: CategoryPage[] = []): string {
  const items = products.map((product) => googleFeedItem(product, categories)).filter((item) => item !== null);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n<channel>\n${[
    tag("title", SITE_NAME), tag("link", SITE_URL), tag("description", `${SITE_NAME} product catalogue`), ...items,
  ].join("\n")}\n</channel>\n</rss>`;
}
