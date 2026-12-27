import Link from "next/link";
import ProductCardView from "@/components/ProductCard";
import { loadHomeProducts } from "@/lib/homeProducts";
import { wixClientServer } from "@/lib/wixClientServer";

export default async function HomeProducts() {
  const client = await wixClientServer();
  const sections = await loadHomeProducts((url, init) => client.fetchWithAuth(url, init), process.env.FEATURED_PRODUCTS_CATEGORY_ID);

  // On a phone the first section sits close under the banner, so its products show without scrolling.
  return sections.map((section, index) => (
    <section key={section.title} aria-label={section.title} className={`${index ? "mt-10" : "mt-5"} md:mt-12 px-4 md:px-8 lg:px-16 xl:px-32 2xl:px-64`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-2 sm:gap-x-6">
        <h2 className="font-display text-[1.7rem] font-bold sm:text-3xl">{section.title}</h2>
        <Link href={section.href} className="text-sm font-medium text-brand-navy underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
          {section.linkText}
        </Link>
      </div>
      {section.failed ? (
        <p className="mt-6" role="status">We could not load these products. Please refresh in a moment.</p>
      ) : (
        <div className={`${index ? "mt-6" : "mt-3 md:mt-6"} grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-12`}>
          {section.items.map((product) => <ProductCardView key={product.id} product={product} />)}
        </div>
      )}
    </section>
  ));
}
