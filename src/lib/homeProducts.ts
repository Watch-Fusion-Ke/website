import { GIFT_CATEGORY_NAME, GIFT_CATEGORY_SLUG } from "@/lib/categoryNames";
import { loadCategoryPages } from "@/lib/categoryPages";
import { listProducts, type FetchLike, type ProductCard } from "@/lib/storeProducts";

export type HomeSection = { title: string; href: string; linkText: string; items: ProductCard[]; failed?: boolean };

export async function loadHomeProducts(fetchLike: FetchLike, featuredCategoryId?: string): Promise<HomeSection[]> {
  const sections: HomeSection[] = [];
  const wrapped: HomeSection[] = [];
  const arrivals: HomeSection[] = [];
  const shown: string[] = [];
  const add = async (section: Omit<HomeSection, "items">, params: Parameters<typeof listProducts>[1], destination = sections, excludeIds = shown) => {
    try {
      const page = await listProducts(fetchLike, { ...params, inStockOnly: true, excludeIds });
      if (page.items.length) {
        destination.push({ ...section, items: page.items });
        shown.push(...page.items.map((item) => item.id));
      }
    } catch {
      console.error(`Homepage: could not load ${section.title}`);
      destination.push({ ...section, items: [], failed: true });
    }
  };

  const gifts = { title: GIFT_CATEGORY_NAME, href: `/shop/${GIFT_CATEGORY_SLUG}`, linkText: "Shop these gifts" };
  try {
    const categories = await loadCategoryPages(fetchLike);
    const category = categories.find((item) => item.slug === GIFT_CATEGORY_SLUG);
    // A removed or hidden category must never turn into an unfiltered product list.
    if (category) await add(gifts, { categoryId: category.id, categoryOrder: true, limit: 8 }, wrapped);
  } catch {
    console.error("Homepage: could not load the gift category");
    wrapped.push({ ...gifts, items: [], failed: true });
  }

  if (featuredCategoryId?.trim()) {
    await add({ title: "Customer Favourites", href: "/shop", linkText: "Shop all watches and gifts" }, {
      categoryId: featuredCategoryId.trim(), categoryOrder: true, limit: 8,
    });
  }
  await add({ title: "New Arrivals", href: "/shop?sort=desc%20created", linkText: "Shop new arrivals" }, { sort: "desc created", limit: 12 }, arrivals, []);
  await add({ title: "Deals", href: "/deals", linkText: "Shop all deals" }, { onSale: true, limit: 4 });
  // New Arrivals is always the newest products, even ones already shown above. The other rows avoid repeats.
  // The page shows the gifts under the banner, then arrivals.
  return [...wrapped, ...arrivals, ...sections];
}
