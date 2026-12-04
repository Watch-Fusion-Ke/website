import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("product page buttons", () => {
  const source = readFileSync("src/app/[slug]/page.tsx", "utf8");
  const customizeProducts = readFileSync("src/components/CustomizeProducts.tsx", "utf8");

  it("keeps the option selector, cart action and WhatsApp order on the product page", () => {
    expect(source).toContain("<CustomizeProducts");
    expect(customizeProducts).toContain('className="flex flex-col gap-3"');
    expect(customizeProducts).toContain("<Add");
    expect(customizeProducts).toContain("<OrderOnWhatsApp");
    expect(customizeProducts.indexOf("<Add")).toBeLessThan(customizeProducts.indexOf("<OrderOnWhatsApp"));
    expect(source).toContain("<OrderOnWhatsApp");
  });
});
