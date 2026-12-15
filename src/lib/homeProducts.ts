import { loadCategoryPages } from "@/lib/categoryPages";
import { listProducts, type FetchLike, type ProductCard } from "@/lib/storeProducts";

export type HomeSection = { title: string; href: string; linkText: string; items: ProductCard[]; failed?: boolean };

export async function loadHomeProducts(fetchLike: FetchLike, featuredCategoryId?: string): Promise<HomeSection[]> {
  const sections: HomeSection[] = [];
  const arrivals: HomeSection[] = [];
  const shown: string[] = [];
  const add = async (section: Omit<HomeSection, "items">, params: Parameters<typeof listProducts>[1], destination = sections) => {
    try {
      const page = await listProducts(fetchLike, { ...params, inStockOnly: true, excludeIds: shown });
      if (page.items.length) {
        destination.push({ ...section, items: page.items });
        shown.push(...page.items.map((item) => item.id));
      }
    } catch {
      console.error(`Homepage: could not load ${section.title}`);
      destination.push({ ...section, items: [], failed: true });
    }
  };

  const christmas = { title: "Christmas Gifts", href: "/shop/christmas-gift-packages", linkText: "Shop Christmas gifts" };
  try {
    const categories = await loadCategoryPages(fetchLike);
    const category = categories.find((item) => item.slug === "christmas-gift-packages");
    // A removed or hidden category must never turn into an unfiltered product list.
    if (category) await add(christmas, { categoryId: category.id, categoryOrder: true, limit: 8 });
  } catch {
    console.error("Homepage: could not load Christmas category");
    sections.push({ ...christmas, items: [], failed: true });
  }

  if (featuredCategoryId?.trim()) {
    await add({ title: "Customer Favourites", href: "/shop", linkText: "Shop all watches and gifts" }, {
      categoryId: featuredCategoryId.trim(), categoryOrder: true, limit: 8,
    });
  }
  await add({ title: "New Arrivals", href: "/shop?sort=desc%20created", linkText: "Shop new arrivals" }, { sort: "desc created", limit: 8 }, arrivals);
  await add({ title: "Deals", href: "/deals", linkText: "Shop all deals" }, { onSale: true, limit: 4 });
  // Select seasonal and curated picks first to preserve their products; display arrivals first.
  return [...arrivals, ...sections];
}
