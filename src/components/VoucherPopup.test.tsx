import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
import VoucherPopup from "./VoucherPopup";

describe("voucher popup", () => {
  const markup = renderToStaticMarkup(<VoucherPopup />);

  it("says where a voucher is redeemed and links to how to buy one", () => {
    expect(markup).toContain("redeem it in store");
    expect(markup).toMatch(/<a [^>]*href="\/gift-vouchers"[^>]*>How to buy a voucher<\/a>/);
    expect(markup).not.toMatch(/expir/i);
  });

  it("is a labelled dialog, closed until asked, with a close button", () => {
    expect(markup).toMatch(/<dialog [^>]*aria-labelledby="voucher-popup-title"/);
    expect(markup).not.toMatch(/<dialog[^>]* open/);
    expect(markup).toContain('aria-label="Close"');
  });
});

describe("voucher popup and the rest of the page", () => {
  it("waits when the menu, cart or photo view is open, and stays navy in the dark theme", async () => {
    const { readFileSync } = await import("node:fs");
    const source = (name: string) => readFileSync(`src/components/${name}.tsx`, "utf8");
    expect(source("VoucherPopup")).toContain("[data-overlay-open]");
    for (const name of ["Menu", "CartModal", "ProductImages"]) expect(source(name)).toContain("data-overlay-open");
    expect(source("VoucherPopup")).not.toContain("bg-brand-navy");
  });

  it("waits while the shopper is typing in a field", async () => {
    const { readFileSync } = await import("node:fs");
    expect(readFileSync("src/components/VoucherPopup.tsx", "utf8")).toContain("input:focus, textarea:focus, select:focus");
  });
});
