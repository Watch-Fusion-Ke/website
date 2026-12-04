import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/wixClientServer", () => ({ wixClientServer: async () => ({}) }));

import { corporateSlide, promotionalSlides, christmasSlide, fallbackSlides } from "@/components/Slider";

describe("banner slides shown until promotions exist in the shop's content", () => {
  it("are two, as the shop owner asked", () => {
    expect(fallbackSlides).toHaveLength(2);
  });

  it("make no claim about new arrivals, because nothing in the store marks a product as new", () => {
    const text = JSON.stringify(fallbackSlides).toLowerCase();
    expect(text).not.toContain("new arrivals");
    expect(text).not.toContain("just landed");
  });

  it("each have a headline, a button and a link that stays on the site", () => {
    for (const slide of fallbackSlides) {
      expect(slide.title.length).toBeGreaterThan(0);
      expect(slide.buttonText.length).toBeGreaterThan(0);
      expect(slide.url).toMatch(/^\/(?!\/)/);
    }
  });
});


describe("corporate Christmas slide", () => {
  it("comes first, ahead of the existing Christmas gifts slide", () => {
    const slides = promotionalSlides(fallbackSlides, true, Date.parse("2026-12-04T00:00:00Z"));
    expect(slides[0]).toBe(corporateSlide);
    expect(slides[1]).toBe(christmasSlide);
    expect(slides.slice(2)).toEqual(fallbackSlides);
  });
  it("disappears at Nairobi midnight on 1 January and never restores the old Christmas category slide", () => {
    expect(promotionalSlides(fallbackSlides, true, Date.parse("2026-12-31T21:00:00Z"))).toEqual(fallbackSlides);
    expect(promotionalSlides([christmasSlide, ...fallbackSlides], true, Date.parse("2027-01-02T00:00:00Z"))).toEqual(fallbackSlides);
    expect(promotionalSlides(fallbackSlides, false, Date.parse("2027-01-02T00:00:00Z"))).toEqual(fallbackSlides);
  });
});
