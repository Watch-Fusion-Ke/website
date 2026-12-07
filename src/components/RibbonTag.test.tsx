import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import RibbonTag from "@/components/RibbonTag";

describe("RibbonTag", () => {
  const html = renderToStaticMarkup(<RibbonTag name="New Arrival" className="extra" />);

  it("shows the ribbon name, with the full name on hover when it is cut short", () => {
    expect(html).toContain(">New Arrival</span>");
    expect(html).toContain('title="New Arrival"');
    expect(html).toContain("truncate");
  });

  it("uses navy with white text, never gold text on white", () => {
    expect(html).toContain("bg-brand-navy");
    expect(html).toContain("text-white");
    expect(html).not.toContain("text-brand-gold");
  });

  it("takes extra classes for placement", () => {
    expect(html).toContain("extra");
  });
});
