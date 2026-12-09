type ProductPage<T> = {
  items: T[];
  hasNext: () => boolean;
  next: () => Promise<ProductPage<T>>;
};

// The visitor query used by the sitemap: visible products, 100 at a time, one canonical slug each.
// Throw on incomplete paging so a feed cannot silently remove the rest of the catalogue.
export async function loadCatalogProducts<T extends { slug?: string; visible?: boolean | null }>(catalog: {
  queryProducts: () => { limit: (size: number) => { find: () => Promise<ProductPage<T>> } };
}): Promise<T[]> {
  const products: T[] = [];
  const seen = new Set<string>();
  let page = await catalog.queryProducts().limit(100).find();
  for (let pages = 0; pages < 20; pages++) {
    for (const product of page.items) {
      if (!product.slug || product.visible === false || seen.has(product.slug)) continue;
      seen.add(product.slug);
      products.push(product);
    }
    if (!page.hasNext()) return products;
    if (pages === 19) throw new Error("Product catalogue exceeds the paging limit");
    page = await page.next();
  }
  return products;
}
