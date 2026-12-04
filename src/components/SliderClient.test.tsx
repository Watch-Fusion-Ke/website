import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import SliderClient, { type SlideData } from "@/components/SliderClient";
import { readFileSync } from "node:fs";

const slide = (n: number, extra: Partial<SlideData> = {}): SlideData => ({
  id: `s${n}`,
  title: `Headline ${n}`,
  description: `A long description of slide ${n}`,
  categoryTag: `Tag ${n}`,
  buttonText: `Button ${n}`,
  url: `/shop?slide=${n}`,
  img: `/products/photo${n}.jpg`,
  bg: "from-zinc-900 to-black",
  ...extra,
});

const render = (slides: SlideData[]) => renderToStaticMarkup(<SliderClient slides={slides} />);

describe("SliderClient", () => {
  it("shows each slide's headline, button text and link", () => {
    const html = render([slide(1), slide(2)]);
    for (const n of [1, 2]) {
      expect(html).toContain(`Headline ${n}`);
      expect(html).toContain(`Button ${n}`);
      expect(html).toContain(`href="/shop?slide=${n}"`);
    }
  });

  it("has one main heading on the page, the first slide's headline; the other slides' headlines look the same but are not main headings", () => {
    const html = render([slide(1), slide(2), slide(3)]);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toMatch(/<h1[^>]*>Headline 1<\/h1>/);
    for (const n of [2, 3]) {
      const tag = html.match(new RegExp(`<p class="([^"]*)"[^>]*>Headline ${n}</p>`))?.[1] ?? "";
      expect(tag).toContain("text-white");
      expect(tag).toContain("font-semibold");
    }
  });

  it("keeps the banner short: no description paragraph and no category tag on top of the photo", () => {
    const html = render([slide(1)]);
    expect(html).not.toContain("A long description of slide 1");
    expect(html).not.toContain("Tag 1");
  });

  it("never sizes the banner to the full height of the screen", () => {
    const html = render([slide(1), slide(2)]);
    expect(html).not.toContain("100vh");
    expect(html).not.toContain("h-screen");
  });

  it("takes slides that are off screen out of the tab order and away from screen readers", () => {
    const html = render([slide(1), slide(2)]);
    expect(html).toContain('aria-hidden="false"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('tabindex="-1"');
  });

  it("uses a single link as the button, not a button inside a link", () => {
    expect(render([slide(1)])).not.toContain("<button class=\"rounded-lg");
  });

  it("has one dot per slide, labelled for screen readers", () => {
    const html = render([slide(1), slide(2), slide(3)]);
    for (const n of [1, 2, 3]) expect(html).toContain(`aria-label="Go to slide ${n}"`);
    expect(html).not.toContain('aria-label="Go to slide 4"');
  });

  it("describes each photo with the slide's headline", () => {
    expect(render([slide(1)])).toContain('alt="Headline 1"');
  });

  it("renders nothing when there are no slides", () => {
    expect(render([])).toBe("");
  });

  it("lines the banner up with the product grid on large screens and runs edge to edge on phones", () => {
    const html = render([slide(1)]);
    const outer = html.match(/^<div class="([^"]*)"/)?.[1].split(" ") ?? [];
    for (const c of ["md:px-8", "lg:px-16", "xl:px-32", "2xl:px-64"]) expect(outer).toContain(c);
    expect(outer).not.toContain("px-4");
  });

  it("rounds the banner corners on large screens only", () => {
    expect(render([slide(1)])).toContain("md:rounded-lg");
  });

  it("does not add the page margins a second time inside the banner", () => {
    const html = render([slide(1)]);
    expect(html.match(/2xl:px-64/g)).toHaveLength(1);
  });

  it("keeps the headline clear of the arrows on large screens", () => {
    const html = render([slide(1)]);
    expect(html).toContain("md:pl-16");
    expect(html).toContain("md:pr-20");
  });
});


describe("Christmas carousel frames and artwork", () => {
  const festive = (n: number, corporate = false) => slide(n, {
    corporate, expiresWithChristmas: true,
    img: `/images/christmas/slide-${corporate ? "corporate" : "xmas"}-desktop.webp`,
    mobileImg: `/images/christmas/slide-${corporate ? "corporate" : "xmas"}-mobile.webp`,
    alt: "Approved hero description",
    subtitle: corporate ? "CORPORATE & BULK ORDERS" : "SAME-DAY DELIVERY · CUSTOM ENGRAVING",
  });

  it("uses one fixed viewport and inherited frame heights for corporate, festive and existing slides", () => {
    const html = render([festive(0, true), festive(1), slide(2)]);
    expect(html.match(/h-56 sm:h-64 md:h-72 xl:h-\[22rem\]/g)).toHaveLength(1);
    const frames = Array.from(html.matchAll(/aria-hidden="(?:true|false)" class="([^"]*)"/g));
    expect(frames).toHaveLength(3);
    for (const [, classes] of frames) {
      expect(classes).toContain("h-full");
      expect(classes).not.toMatch(/h-56|h-64|h-72|22rem/);
    }
    expect(html).toContain("flex h-full transition-transform");
    expect(html).toContain("z-[6]");
    const effects = readFileSync(new URL("./ChristmasEffects.module.css", import.meta.url), "utf8");
    expect(effects).toContain("z-index: 5");
  });

  it("uses the desktop space for a continuous corporate heading and the invoice note", () => {
    const html = render([festive(0, true)]);
    expect(html).toContain("lg:max-w-none lg:whitespace-normal");
    expect(html).toContain("A long description of slide 0");
    expect(render([slide(1)])).not.toContain("A long description of slide 1");
  });

  it("art-directs both festive slides, skips their overlay and keeps only one button per slide", () => {
    const html = render([festive(0, true), festive(1)]);
    expect(html.match(/<picture>/g)).toHaveLength(2);
    for (const name of ["corporate", "xmas"]) {
      expect(html).toContain(`srcSet="/images/christmas/slide-${name}-desktop.webp"`);
    }
    expect(html).toContain('media="(min-width: 768px)"');
    expect(html).toContain('alt="Approved hero description"');
    expect(html).toContain('object-cover object-right');
    expect(html).not.toContain("bg-gradient-to-t");
    expect(html).not.toContain("Did you know");
    expect(html.match(/<a /g)).toHaveLength(2);
    expect(html).toContain("CORPORATE &amp; BULK ORDERS");
    expect(html).toContain("SAME-DAY DELIVERY · CUSTOM ENGRAVING");
    expect(html.match(/rel="preload"/g)).toHaveLength(2);
    expect(html).toContain('media="(max-width: 767px)"');
    expect(html).toContain('imageSizes="100vw"');
    expect(html).toContain('loading="eager"');
    expect(render([slide(1)])).not.toContain('<picture>');
    expect(render([slide(1)])).toContain("bg-gradient-to-t");
  });

  it("keeps festive subtitles secondary on desktop and hides them on mobile", () => {
    const html = render([festive(0, true), festive(1)]);
    expect(html.match(/hidden md:block text-sm xl:text-base font-medium tracking-wide whitespace-nowrap text-brand-gold/g)).toHaveLength(2);
    expect(html).toContain("gap-3");
    expect(html).toContain("py-2.5 px-6 text-sm");
    expect(html).toContain("py-2.5 px-6 text-sm hover:bg-brand-gold-dark active:scale-95 transition-all duration-200 whitespace-nowrap");
    expect(html).toContain("max-[359px]:whitespace-normal");
    expect(html).not.toContain("max-[399px]:px-5");
    expect(html).not.toContain("max-[359px]:px-2");
  });
});
