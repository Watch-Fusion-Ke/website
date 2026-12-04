import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
import XmasCorporatePopup from "./XmasCorporatePopup";
import { XMAS_CORPORATE_WHATSAPP, XMAS_CORPORATE_SHOP } from "@/lib/promos/xmasCorporate";

describe("corporate popup", () => {
  const markup = renderToStaticMarkup(<XmasCorporatePopup />);
  const text = markup.replace(/&amp;/g, "&").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  it("keeps every line of the client-approved wording", () => {
    for (const copy of ["Christmas Gifts for Your Team", "Dear Valued Clients,", "Did you know that you can request an official invoice & an eTIMS receipt for your corporate and bulk orders?", "We look forward to serving you this festive season.", "Thank you for always choosing us.", "Watch Fusion Ke"]) expect(text).toContain(copy);
    expect(markup).toMatch(/<em[^>]*>Did you know<\/em>/);
    expect(markup).toContain('<em>Thank you for always choosing us.</em>');
  });
  it("uses a labelled native modal, a close icon, and a decorative lazy image", () => {
    expect(markup).toContain('<dialog');expect(markup).toContain('role="dialog"');
    expect(markup).toContain('aria-modal="true"');expect(markup).toContain('aria-labelledby="xmas-corporate-heading"');
    expect(markup).toContain('aria-label="Close Christmas promotion"');expect(markup).toContain('<svg');
    expect(markup).toContain('alt=""');expect(markup).toContain('loading="lazy"');
    expect(markup).toContain('width="840"');expect(markup).toContain('height="560"');
  });
  it("shares the approved chat and Christmas-category links", () => {
    expect(markup.replace(/&amp;/g, "&").replace(/&#x27;/g, "'")).toContain(XMAS_CORPORATE_WHATSAPP);
    expect(markup).toContain(`href="${XMAS_CORPORATE_SHOP}"`);
  });
  it("keeps the card wider and compact across desktop and mobile", () => {
    const css = readFileSync("src/components/XmasCorporatePopup.module.css", "utf8");
    expect(css).toContain("prefers-reduced-motion: reduce");expect(css).toContain("animation: none");
    expect(css).toContain("#FAF7F0");expect(css).toContain("max-width: 540px");
    expect(css).toContain("@media (max-width: 600px)");expect(css).toContain("width: 94vw");
    expect(css).toContain("aspect-ratio: 2.1 / 1");
  });
});
