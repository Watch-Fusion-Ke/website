import type { products } from "@wix/stores";

export type VariantPrice = { price: number; discountedPrice: number };

const pricesOf = (data?: products.PriceData) => {
  const price = data?.price ?? undefined;
  const discounted = data?.discountedPrice;
  return { price, discountedPrice: price != null && discounted != null && discounted > 0 && discounted < price ? discounted : price };
};

export const priceOfVariant = (variant: products.Variant): VariantPrice | undefined => {
  const data = variant.variant?.convertedPriceData ?? variant.variant?.priceData;
  if (typeof data?.price !== "number") return undefined;
  return { price: data.price, discountedPrice: pricesOf(data).discountedPrice ?? data.price };
};

// Before options are chosen, the page shows "From" the cheapest variant only when variant prices differ.
// If every variant costs the same, it keeps the product-level price as before.
export function openingProductPrice(product: Pick<products.Product, "price" | "variants" | "productOptions">) {
  const variants = (product.variants ?? []).map(priceOfVariant).filter((price): price is VariantPrice => Boolean(price));
  const different = new Set(variants.map(({ price, discountedPrice }) => `${price}:${discountedPrice}`)).size > 1;
  if (product.productOptions?.length && different) {
    return variants.reduce((lowest, price) => price.discountedPrice < lowest.discountedPrice ? price : lowest);
  }
  return pricesOf(product.price);
}
