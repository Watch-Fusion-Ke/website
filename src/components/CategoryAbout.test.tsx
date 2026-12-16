import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CategoryAbout from "@/components/CategoryAbout";

describe("CategoryAbout", () => {
  it("shows the heading and each paragraph", () => {
    const html = renderToStaticMarkup(<CategoryAbout heading="About our Olevs range" paragraphs={["One.", "Two."]} />);
    expect(html).toContain("<h2");
    expect(html).toContain("About our Olevs range");
    expect(html.match(/<p /g)).toHaveLength(2);
    expect(html).toContain('aria-labelledby="about-our-olevs-range-heading"');
    expect(html).toContain('<h2 id="about-our-olevs-range-heading"');
    expect(html).not.toContain("aria-label=");
  });

  it("shows nothing when there is no text", () => {
    expect(renderToStaticMarkup(<CategoryAbout heading="About" paragraphs={[]} />)).toBe("");
  });

  it("turns approved model references into readable product links without changing the words", () => {
    const html = renderToStaticMarkup(<CategoryAbout heading="About Naviforce" paragraphs={["Our NF8032 and NF9214 watches."]} categorySlug="naviforce-watches-kenya" />);
    expect(html).toContain('href="/naviforce-nf8032"');
    expect(html).toContain('href="/naviforce-9214-available-in-blue-and-black-face"');
    expect(html.replace(/<[^>]+>/g, "")).toBe("About NaviforceOur NF8032 and NF9214 watches.");
  });
});
