import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import HeroBanner from "./HeroBanner";
import { NEW_YEAR_BANNER_END } from "@/lib/newYear";

const render = (now: number) => renderToStaticMarkup(<HeroBanner now={now} />);
const text = (html: string) => html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ");

describe("home banner", () => {
  it("shows one New Year greeting with a Shop now button", () => {
    const html = render(Date.parse("2026-12-28T09:00:00+03:00"));
    expect(text(html)).toContain("Thank you for shopping with us. We wish you a happy and prosperous 2027");
    expect(html).toMatch(/<a [^>]*href="\/shop"[^>]*>Shop now<\/a>/);
    expect(html.match(/<h1/g)).toHaveLength(1);
  });

  it("sends each shape of screen its own fireworks picture", () => {
    const html = render(Date.parse("2026-12-28T09:00:00+03:00"));
    expect(html).toMatch(/<source media="\(min-width: 1024px\)" srcSet="\/images\/new-year\/banner-wide\.webp"/i);
    expect(html).toMatch(/<source media="\(min-width: 640px\)" srcSet="\/images\/new-year\/banner-narrow\.webp"/i);
    expect(html).toMatch(/<img src="\/images\/new-year\/banner-phone\.webp" alt=""/);
  });

  it("keeps the phone banner short of words, with the whole of it opening the shop", () => {
    const html = render(Date.parse("2026-12-28T09:00:00+03:00"));
    expect(html).toMatch(/<span class="sr-only sm:not-sr-only">We wish you a <\/span>/);
    expect(html).toMatch(/<a class="[^"]*after:absolute after:inset-0[^"]*sm:after:hidden[^"]*" href="\/shop">/);
  });

  it("keeps the greeting through 15 January in Nairobi, then returns to the usual banner", () => {
    expect(text(render(NEW_YEAR_BANNER_END - 1))).toContain("prosperous 2027");
    const after = text(render(NEW_YEAR_BANNER_END));
    expect(after).not.toContain("2027");
    expect(after).toContain("WEAR THE MOMENT");
    expect(NEW_YEAR_BANNER_END).toBe(Date.parse("2027-01-15T21:00:00Z"));
  });
});

describe("home banner in the dark theme", () => {
  it("uses no class that the dark theme restyles into a gold button", () => {
    expect(render(Date.parse("2026-12-28T09:00:00+03:00"))).not.toMatch(/(bg|from)-brand-navy/);
  });
});
