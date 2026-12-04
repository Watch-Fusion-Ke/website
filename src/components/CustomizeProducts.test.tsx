// @vitest-environment jsdom
import { createRoot, type Root } from "react-dom/client";
import { act } from "react-dom/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { products } from "@wix/stores";
import CustomizeProducts from "@/components/CustomizeProducts";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("@/components/Add", () => ({
  default: () => <button type="button">Add to Cart</button>,
}));

const productOptions: products.ProductOption[] = [
  {
    name: "Color",
    choices: [{ description: "Green Dial", value: "#176b4d" }],
  },
  {
    name: "Set",
    choices: [
      { description: "Pair: His and Hers", value: "pair" },
      { description: "His watch only", value: "single" },
    ],
  },
];

const variant = (
  set: string,
  price: number,
  discountedPrice = price
): products.Variant => ({
  _id: set,
  choices: { Color: "Green Dial", Set: set },
  variant: {
    priceData: { currency: "KES", price, discountedPrice },
    convertedPriceData: { currency: "KES", price, discountedPrice },
  },
  stock: { inStock: true, quantity: 5 },
});

const mixedPriceVariants = [
  variant("Pair: His and Hers", 5500),
  variant("His watch only", 3000),
];

const mount = async (variants: products.Variant[]) => {
  const container = document.createElement("div");
  document.body.append(container);
  const root: Root = createRoot(container);
  await act(async () => {
    root.render(
      <CustomizeProducts
        productId="couple-set"
        variants={variants}
        productOptions={productOptions}
        productName="Couple watch set"
        productPrice={3000}
        productDiscountedPrice={3000}
        productUrl="https://www.watchfusionkenya.com/couple-watch-set-in-gift-box"
      />
    );
  });
  return { container, root };
};

const clickChoice = async (container: HTMLElement, choice: string) => {
  const item = choice === "Green Dial"
    ? container.querySelector("li")
    : Array.from(container.querySelectorAll("li")).find(
    (element) => element.textContent?.trim() === choice
  );
  if (!item) throw new Error(`Could not find option ${choice}`);
  await act(async () => item.dispatchEvent(new MouseEvent("click", { bubbles: true })));
};

afterEach(() => {
  document.body.innerHTML = "";
});

describe("variant pricing", () => {
  it("shows the lowest price first, then the selected variant price and WhatsApp price", async () => {
    const { container, root } = await mount(mixedPriceVariants);
    expect(container.textContent).toContain("From KES 3,000");

    await clickChoice(container, "Green Dial");
    await clickChoice(container, "Pair: His and Hers");
    expect(container.textContent).toContain("KES 5,500");
    expect(container.textContent).not.toContain("From KES");

    const pairOrder = new URL(container.querySelector("a[aria-label^='Order on WhatsApp']")!.getAttribute("href")!);
    expect(pairOrder.searchParams.get("text")).toContain("Price: KES 5,500");

    await clickChoice(container, "His watch only");
    expect(container.textContent).toContain("KES 3,000");
    const singleOrder = new URL(container.querySelector("a[aria-label^='Order on WhatsApp']")!.getAttribute("href")!);
    expect(singleOrder.searchParams.get("text")).toContain("Price: KES 3,000");

    await act(async () => root.unmount());
  });

  it("keeps the current price presentation for products whose variants all cost the same", async () => {
    const { container, root } = await mount([
      variant("Pair: His and Hers", 3000),
      variant("His watch only", 3000),
    ]);

    expect(container.textContent).toContain("KES 3000");
    expect(container.textContent).not.toContain("From KES");

    await clickChoice(container, "Green Dial");
    await clickChoice(container, "Pair: His and Hers");
    expect(container.textContent).toContain("KES 3000");
    expect(container.textContent).not.toContain("From KES");

    await act(async () => root.unmount());
  });

  it("strikes through a selected variant's original price when discounted", async () => {
    const { container, root } = await mount([
      variant("Pair: His and Hers", 6000, 5500),
      variant("His watch only", 3000),
    ]);

    await clickChoice(container, "Green Dial");
    await clickChoice(container, "Pair: His and Hers");
    expect(container.textContent).toContain("KES 6,000");
    expect(container.textContent).toContain("KES 5,500");
    expect(container.querySelector(".line-through")?.textContent).toContain("KES 6,000");

    await act(async () => root.unmount());
  });
});
