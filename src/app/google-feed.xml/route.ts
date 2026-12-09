import { loadCatalogProducts } from "@/lib/catalogProducts";
import { loadCategoryPages } from "@/lib/categoryPages";
import { googleFeed } from "@/lib/googleFeed";
import { wixCatalogClient } from "@/lib/wixCatalogClient";

export const revalidate = 3600;

export async function GET() {
  try {
    const client = wixCatalogClient();
    const products = await loadCatalogProducts(client.products);
    const categories = await loadCategoryPages((url, init) => client.fetchWithAuth(url, init));
    return new Response(googleFeed(products, categories), {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    });
  } catch {
    // Do not publish an empty/partial catalogue when Wix is unavailable.
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
