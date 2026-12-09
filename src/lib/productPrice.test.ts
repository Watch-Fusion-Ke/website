import { describe, expect, it } from "vitest";
import { openingProductPrice, priceOfVariant } from "@/lib/productPrice";

describe("the price before options are selected", () => {
  it.each([undefined, 0, -1, 3500, 4000, NaN])("ignores a discounted price of %s when it is not a lower positive price", (discountedPrice) => {
    expect(openingProductPrice({ price: { price: 3500, discountedPrice } })).toEqual({ price: 3500, discountedPrice: 3500 });
  });
  it("takes the lowest discounted variant and its own full price when variants differ", () => {
    expect(openingProductPrice({ price: { price: 9000, discountedPrice: 8000 }, productOptions: [{ name: "Set" }], variants: [
      { variant: { priceData: { price: 5000, discountedPrice: 4000 } } },
      { variant: { priceData: { price: 3500, discountedPrice: 3000 } } },
    ] })).toEqual({ price: 3500, discountedPrice: 3000 });
  });

  it("keeps the base price when variant prices are all equal or there are no options", () => {
    const product = { price: { price: 3500 }, productOptions: [{ name: "Colour" }],
      variants: [{ variant: { priceData: { price: 4000 } } }, { variant: { priceData: { price: 4000 } } }] };
    expect(openingProductPrice(product)).toEqual({ price: 3500, discountedPrice: 3500 });
    expect(openingProductPrice({ ...product, productOptions: [], variants: [
      { variant: { priceData: { price: 3000 } } }, { variant: { priceData: { price: 4000 } } },
    ] })).toEqual({ price: 3500, discountedPrice: 3500 });
  });

  it("uses converted variant prices where the page does and ignores missing variant prices", () => {
    expect(priceOfVariant({ variant: { priceData: { price: 1 }, convertedPriceData: { price: 3000 } } }))
      .toEqual({ price: 3000, discountedPrice: 3000 });
    expect(priceOfVariant({})).toBeUndefined();
    expect(openingProductPrice({})).toEqual({ price: undefined, discountedPrice: undefined });
  });
});
