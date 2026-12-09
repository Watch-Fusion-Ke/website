import { describe, expect, it } from "vitest";
import {
  brandOf,
  breadcrumbJsonLd,
  jsonLdScript,
  organizationJsonLd,
  plainText,
  productJsonLd,
  productSeoOf,
  RETURN_POLICY,
  NO_RETURN_POLICY,
  hasRealFlowers,
  pageShare,
  productMetadata,
  summarise,
  websiteJsonLd,
} from "@/lib/seo";
import { ADDRESS_LINES, EMAIL, INSTAGRAM_URL, OPENING_HOURS, TIKTOK_URL, WHATSAPP_NUMBER } from "@/lib/contact";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const html =
  "<p>An analogue quartz men's watch with a black dial, a leather band and a day and date display.</p><p>Key features</p><ul><li>Water resistant</li><li>Day and date display</li></ul><p>Specifications</p><ul><li>Case size: 45.1 x 38 x 9.4 mm</li></ul>";

describe("shared product SEO mapping", () => {
  it("preserves the page's Wix SEO tags, opening price, stock, brand and gallery", () => {
    const tags = [{ type: "meta", props: { name: "description", content: "The shop's own description" } }];
    const seo = productSeoOf({
      name: "Casio Watch", slug: "casio-watch", description: html, seoData: { tags },
      price: { price: 3500, discountedPrice: 3000 }, stock: { inStock: false },
      sku: "watch-sku", brand: "Casio", media: {
        mainMedia: { image: { url: "https://images.example/main.jpg" } },
        items: [{ image: { url: "https://images.example/gallery.jpg" } }],
      },
    });
    expect(seo).toMatchObject({ name: "Casio Watch", slug: "casio-watch", description: html, seoTags: tags,
      price: 3000, inStock: false, sku: "watch-sku", brand: "Casio",
      imageUrl: "https://images.example/main.jpg", imageUrls: ["https://images.example/gallery.jpg"],
    });
    expect(productMetadata(seo).description).toBe("The shop's own description");
    expect(productJsonLd(seo).offers?.availability).toBe("https://schema.org/OutOfStock");
  });
});

describe("the shop's name", () => {
  it("is written one way, Watch Fusion Kenya", () => {
    expect(SITE_NAME).toBe("Watch Fusion Kenya");
  });
});

describe("plainText", () => {
  it("puts a space between paragraphs, list items and line breaks, so words do not run together", () => {
    const text = plainText(html);
    expect(text).toContain("date display. Key features Water resistant Day and date display Specifications");
    expect(text).not.toMatch(/display\.Key|resistantDay/);
  });

  it("turns HTML entities into the characters they stand for, and squeezes spaces", () => {
    expect(plainText("<p>Men&#39;s &amp; Ladies&#x27; watches&nbsp;&nbsp;in   Nairobi</p>")).toBe("Men's & Ladies' watches in Nairobi");
  });

  it("is empty for nothing at all", () => {
    expect(plainText(null)).toBe("");
    expect(plainText("  <p> </p> ")).toBe("");
  });

  it("keeps a bare less-than or greater-than sign in the text instead of treating it as a tag", () => {
    expect(plainText("Price < 5000 and > 3000, 5 < 6 > 4")).toBe("Price < 5000 and > 3000, 5 < 6 > 4");
    expect(plainText("<p>Under <b>5</b> mm</p>")).toBe("Under 5 mm");
  });

  it("reads the typographic characters Wix editors write, as names or as numbers", () => {
    expect(plainText("It&rsquo;s a &ldquo;dive&rdquo; watch &ndash; 50&deg; &#8217; &#x2019; &hellip;")).toBe("It’s a “dive” watch – 50° ’ ’ …");
    expect(plainText("&#99999999; &bogus;")).toBe("&#99999999; &bogus;");
  });

  it("stays fast on a huge text full of less-than signs", () => {
    const started = Date.now();
    plainText("<".repeat(200000));
    plainText("<a ".repeat(100000));
    expect(Date.now() - started).toBeLessThan(1500);
  });

  it("drops comments and doctype-like tags", () => {
    expect(plainText("a<!-- hidden -->b<!DOCTYPE html>c")).toBe("a b c");
  });

  it("leaves no tags behind, and no script text from a hostile description", () => {
    expect(plainText('<b>Hi</b><img src=x onerror="alert(1)"><br/>there')).toBe("Hi there");
  });
});

describe("summarise", () => {
  it("leaves a short text alone", () => {
    expect(summarise("A short sentence.")).toBe("A short sentence.");
  });

  it("stops at the end of the last whole sentence that fits, so a result never ends mid-spec", () => {
    const text = "An analogue quartz men's watch with a black dial, a leather band and a day and date display. Key features Water resistant Day and date display Analogue, 3 hands (hour, minute, second) Specifications";
    const out = summarise(text);
    expect(out).toBe("An analogue quartz men's watch with a black dial, a leather band and a day and date display.");
    expect(out.length).toBeLessThanOrEqual(155);
  });

  it("falls back to the last whole word with an ellipsis when no sentence ends in time", () => {
    const out = summarise("word ".repeat(80).trim());
    expect(out.length).toBeLessThanOrEqual(156);
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/\s…$/);
  });

  it("does not stop at a dot inside a model number or a size", () => {
    const out = summarise("Case size 45.1 x 38 x 9.4 mm and a very long description of the watch that goes on and on without any full stop for a long long time indeed so far and then some more words follow after it too");
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/45\.$/);
  });
});

describe("productMetadata", () => {
  const base = { name: "Casio MTP-V006L-1B Black Dial Leather Strap Men's Watch", slug: "casio-mtp-v006l-1b", description: html, imageUrl: "https://static.wixstatic.com/media/a.png", price: 6000, inStock: true };

  it("uses the title and description the shop wrote in the store for the product", () => {
    const m = productMetadata({ ...base, seoTags: [{ type: "title", children: "Casio MTP-V006L-1B | Black Leather Watch Kenya" }, { type: "meta", props: { name: "description", content: "Buy it in Nairobi." } }] });
    expect(m.title).toEqual({ absolute: "Casio MTP-V006L-1B | Black Leather Watch Kenya" });
    expect(m.description).toBe("Buy it in Nairobi.");
    expect(m.openGraph).toMatchObject({ title: "Casio MTP-V006L-1B | Black Leather Watch Kenya", description: "Buy it in Nairobi." });
  });

  it("makes a clean description from the product's own text when the shop wrote none", () => {
    const m = productMetadata(base);
    expect(m.title).toBe(base.name);
    expect(m.description).toBe("An analogue quartz men's watch with a black dial, a leather band and a day and date display.");
  });

  it("falls back to a plain sentence naming the watch when there is no text at all", () => {
    const m = productMetadata({ ...base, description: "" });
    expect(String(m.description)).toContain(base.name);
    expect(String(m.description)).toContain(SITE_NAME);
  });

  it("has one canonical address on the www site, and a share picture with the product's name as its text", () => {
    const m = productMetadata(base);
    expect(m.alternates?.canonical).toBe(`${SITE_URL}/casio-mtp-v006l-1b`);
    expect(m.openGraph).toMatchObject({ url: `${SITE_URL}/casio-mtp-v006l-1b`, siteName: SITE_NAME, images: [{ url: base.imageUrl, alt: base.name }] });
    expect(m.twitter).toMatchObject({ card: "summary_large_image", images: [base.imageUrl] });
  });

  it("names the shop in the share title the same way as everywhere else", () => {
    const m = productMetadata(base);
    expect((m.openGraph as { title: string }).title).toBe(`${base.name} | ${SITE_NAME}`);
    expect(JSON.stringify(m)).not.toContain("WatchFusion Kenya");
  });

  it("falls back to the site's own picture when the product has none", () => {
    const m = productMetadata({ ...base, imageUrl: null });
    expect(m.openGraph).toMatchObject({ images: [{ url: "/share-image.png" }] });
  });
});

describe("the November product SEO quick wins", () => {
  const products = [
    { name: "Olevs 1112 Men's Digital Watch", slug: "olevs-1112", model: "Olevs 1112", price: 3500, amount: "KES 3,500" },
    { name: "Hannah Martin HM-CZ32 Rose Gold Mesh Ladies' Watch", slug: "hannah-martin-hm-cz32-rose-gold-mesh-ladies-watch", model: "Hannah Martin HM-CZ32", price: 2999, amount: "KES 2,999" },
    { name: "Poedagar 924 Men's Watch", slug: "poedagar-924", model: "Poedagar 924", price: 3500, amount: "KES 3,500" },
    { name: "Curren 8472 Men's Watch", slug: "curren-8472", model: "Curren 8472", price: 3000, amount: "KES 3,000" },
  ];
  const seoTags = [
    { type: "title", children: "Existing catalog title" },
    { type: "meta", props: { name: "description", content: "Existing catalog description" } },
  ];

  it.each(products)("gives $model accurate price copy across search, shares and structured data", (p) => {
    const product = { ...p, seoTags, imageUrl: "https://static.wixstatic.com/media/watch.jpg", inStock: false };
    const m = productMetadata(product);
    const title = `${p.model} Price in Kenya: ${p.amount} | ${SITE_NAME}`;
    expect(m.title).toEqual({ absolute: title });
    expect(m.description).toContain(p.model);
    expect(m.description).toContain(`in Kenya for ${p.amount}.`);
    expect(m.description).toContain("Nairobi delivery; elsewhere in Kenya, ask on WhatsApp.");
    expect(String(m.description).length).toBeLessThanOrEqual(155);
    expect(m.description).not.toMatch(/free|same.day|waterproof|genuine/i);
    expect(m.openGraph).toMatchObject({ title, description: m.description, url: `${SITE_URL}/${p.slug}`, images: [{ url: product.imageUrl, alt: p.name }] });
    expect(m.twitter).toMatchObject({ title, description: m.description });
    expect(m.alternates?.canonical).toBe(`${SITE_URL}/${p.slug}`);
    expect(productJsonLd(product)).toMatchObject({
      name: p.name, description: m.description,
      offers: { price: p.price, priceCurrency: "KES", availability: "https://schema.org/OutOfStock" },
    });
  });

  it("follows a new catalog price, including cents, instead of retaining the verified snapshot price", () => {
    const p = { ...products[2], price: 3250.50 };
    const m = productMetadata(p);
    expect(m.title).toEqual({ absolute: `Poedagar 924 Price in Kenya: KES 3,250.50 | ${SITE_NAME}` });
    expect(m.description).toContain("KES 3,250.50");
    expect(m.description).not.toContain("3,500");
    expect(productJsonLd(p)).toMatchObject({ description: m.description, offers: { price: 3250.50 } });
  });

  it.each([null, undefined, NaN, Infinity, -1, 0])("retains catalog SEO when the current price is unusable (%s)", (price) => {
    const p = { ...products[0], price, seoTags };
    expect(productMetadata(p)).toMatchObject({ title: { absolute: "Existing catalog title" }, description: "Existing catalog description" });
    expect(productJsonLd(p)).toMatchObject({ description: "Existing catalog description" });
  });

  it("retains the description fallback without a price or catalog SEO", () => {
    const p = { ...products[2], price: null, description: "A stainless steel watch with a date display." };
    expect(productMetadata(p)).toMatchObject({ title: p.name, description: p.description });
  });

  it.each(["olevs-3675", "hannah-martin-1681", "curren-8442", "poedagar-978", "poedagar-924-copy", "constructor"])("leaves other slugs (%s) with catalog SEO", (slug) => {
    expect(productMetadata({ ...products[2], slug, seoTags })).toMatchObject({
      title: { absolute: "Existing catalog title" }, description: "Existing catalog description",
    });
  });
});

describe("productJsonLd", () => {
  const p = { name: "Casio MTP", slug: "casio-mtp", description: html, imageUrl: "https://img/a.png", imageUrls: ["https://img/a.png", "https://img/b.png"], sku: "MTP-1", brand: "Casio", price: 6000, inStock: true, seoTags: [] };

  it("describes the product with a clean description, its brand, its code and all its photos", () => {
    const ld = productJsonLd(p) as Record<string, any>;
    expect(ld["@type"]).toBe("Product");
    expect(ld.description).toBe("An analogue quartz men's watch with a black dial, a leather band and a day and date display.");
    expect(ld.brand).toEqual({ "@type": "Brand", name: "Casio" });
    expect(ld.sku).toBe("MTP-1");
    expect(ld.image).toEqual(["https://img/a.png", "https://img/b.png"]);
    expect(ld.url).toBe(`${SITE_URL}/casio-mtp`);
  });

  it("gives the offer a price in shillings, whether it is in stock, that it is new, and who sells it", () => {
    const offer = (productJsonLd(p) as Record<string, any>).offers;
    expect(offer).toMatchObject({ "@type": "Offer", price: 6000, priceCurrency: "KES", availability: "https://schema.org/InStock", itemCondition: "https://schema.org/NewCondition", url: `${SITE_URL}/casio-mtp` });
    expect(offer.seller).toMatchObject({ "@type": "Organization", name: SITE_NAME });
    expect((productJsonLd({ ...p, inStock: false }) as Record<string, any>).offers.availability).toBe("https://schema.org/OutOfStock");
  });

  it("leaves out the offer for a product with no price, which search engines would reject", () => {
    expect(JSON.stringify(productJsonLd({ ...p, price: null }))).not.toContain('"offers"');
    expect((productJsonLd({ ...p, price: 0 }) as Record<string, any>).offers.price).toBe(0);
  });

  it("leaves out what the product does not have, instead of printing empty values", () => {
    const text = JSON.stringify(productJsonLd({ ...p, name: "Engraved Watch Box", sku: null, brand: null, imageUrl: null, imageUrls: [] }));
    expect(text).not.toContain('"sku"');
    expect(text).not.toContain('"brand"');
    expect(text).not.toContain('"image"');
  });

  it("falls back to the brand in the product name when the store has none", () => {
    const ld = productJsonLd({ ...p, name: "Naviforce NF9197", brand: null }) as Record<string, any>;
    expect(ld.brand).toEqual({ "@type": "Brand", name: "Naviforce" });
  });

  it("uses the shop's own description for the product when the shop wrote one in the store", () => {
    const ld = productJsonLd({ ...p, seoTags: [{ type: "meta", props: { name: "description", content: "From the store." } }] }) as Record<string, any>;
    expect(ld.description).toBe("From the store.");
  });
});

describe("brandOf", () => {
  it("keeps the brand the shop entered in the store", () => {
    expect(brandOf("Casio MTP-1374D", "Casio")).toBe("Casio");
    expect(brandOf("Mystery watch", " Seiko ")).toBe("Seiko");
  });

  it("reads the brand from the start of the product name when the store has none", () => {
    expect(brandOf("Casio MTP-1374D Men's Watch", null)).toBe("Casio");
    expect(brandOf("naviforce NF9197 Chronograph", "")).toBe("Naviforce");
    expect(brandOf("CURREN 8386 Quartz", undefined)).toBe("Curren");
    expect(brandOf("Hannah Martin HM-1021 Ladies", null)).toBe("Hannah Martin");
    expect(brandOf("CRRJU 2220 Gold Plated", null)).toBe("Crrju");
    expect(brandOf("Poedagar 613 Steel", null)).toBe("Poedagar");
    expect(brandOf("Olevs 5568", null)).toBe("Olevs");
    expect(brandOf("Reward RD33021L", null)).toBe("Reward");
  });

  it("gives no brand when the name does not start with a known one", () => {
    expect(brandOf("Engraved Wooden Watch Box", null)).toBeUndefined();
    expect(brandOf("Casiotone Gift Set", null)).toBeUndefined();
    expect(brandOf("Premium Casio Gift Package", null)).toBeUndefined();
    expect(brandOf("", null)).toBeUndefined();
  });

  it("gives no brand to a gift, a box, a strap or a card even when its name starts with a brand", () => {
    expect(brandOf("Casio Gift Package", null)).toBeUndefined();
    expect(brandOf("Casio Watch Box", null)).toBeUndefined();
    expect(brandOf("Reward Card", null)).toBeUndefined();
    expect(brandOf("Naviforce Leather Strap", null)).toBeUndefined();
  });

  it("keeps the brand of a watch named after its strap", () => {
    expect(brandOf("Reward RD632829M Men's Ultra Slim Silicone Strap Watch", null)).toBe("Reward");
    expect(brandOf("Reward RD831509M Men's Silicone Strap Watch, 3 Colours", null)).toBe("Reward");
    expect(brandOf("Curren 8442 Men's Rubber and Silicone Strap Watch", null)).toBe("Curren");
    expect(brandOf("Curren 8442 Men's Rubber Strap Watch", null)).toBe("Curren");
    expect(brandOf("Curren 8438 Men's Silicone Strap Watch", null)).toBe("Curren");
    expect(brandOf("Olevs 5568 Steel Band Watches", null)).toBe("Olevs");
    expect(brandOf("Poedagar 9898 Men's Leather Strap Date Watch", null)).toBe("Poedagar");
    expect(brandOf("Casio MTP-1381L-1AV Black Dial Leather Strap Men's Day-Date Watch", null)).toBe("Casio");
    expect(brandOf("Benyar 5171 Men's Watch, 2 Colours", null)).toBe("Benyar");
  });

  it("keeps the brand when the name says who the watch is for, says wristwatch, or uses a curly apostrophe", () => {
    expect(brandOf("Casio Steel Band For Men Watch", null)).toBe("Casio");
    expect(brandOf("Casio Leather Strap Wristwatch", null)).toBe("Casio");
    expect(brandOf("Curren Silicone Strap Men\u2019s Quartz Watch", null)).toBe("Curren");
  });

  it("knows Tomi, but not a Tomi gift set", () => {
    expect(brandOf("Tomi T-080 Men's Watch", null)).toBe("Tomi");
    expect(brandOf("TOMI Men's Watch Gift Set with 2 Leather Straps", null)).toBeUndefined();
  });

  it("still treats a strap sold on its own as an accessory", () => {
    expect(brandOf("Naviforce Replacement Strap Fits Casio Watch", null)).toBeUndefined();
    expect(brandOf("Curren Strap to Watch", null)).toBeUndefined();
    expect(brandOf("Olevs Spare Straps x2 Watch", null)).toBeUndefined();
    expect(brandOf("Casio Band with Watch Pins", null)).toBeUndefined();
    expect(brandOf("Curren Watch Strap", null)).toBeUndefined();
    expect(brandOf("Naviforce Silicone Straps for Watch", null)).toBeUndefined();
    expect(brandOf("Casio Strap Watch Gift Box", null)).toBeUndefined();
  });

  it("knows Wwoor", () => {
    expect(brandOf("Wwoor 8858 Men's Square Dial Watch", null)).toBe("Wwoor");
  });

  it("copes with odd spacing and a dash after the brand", () => {
    expect(brandOf("Casio\u00a0MTP-1374D", null)).toBe("Casio");
    expect(brandOf("Casio\tMTP", null)).toBe("Casio");
    expect(brandOf("Hannah  Martin HM-1021", null)).toBe("Hannah Martin");
    expect(brandOf("Casio-MTP 1374", null)).toBe("Casio");
    expect(brandOf("Casio: MTP", null)).toBe("Casio");
  });

  it("lets the brand entered in the store win over a different one in the name", () => {
    expect(brandOf("Casio MTP-1374D", "Seiko")).toBe("Seiko");
  });
});

describe("breadcrumbJsonLd", () => {
  it("lists the trail from the home page, in order, with full addresses", () => {
    const ld = breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Shop", path: "/shop" }, { name: "Casio", path: "/shop/casio-watches-kenya" }]) as Record<string, any>;
    expect(ld["@type"]).toBe("BreadcrumbList");
    expect(ld.itemListElement.map((i: any) => [i.position, i.name, i.item])).toEqual([
      [1, "Home", `${SITE_URL}/`],
      [2, "Shop", `${SITE_URL}/shop`],
      [3, "Casio", `${SITE_URL}/shop/casio-watches-kenya`],
    ]);
  });
});

describe("organizationJsonLd", () => {
  const ld = organizationJsonLd() as Record<string, any>;

  it("does not offer a shorter name for Google to display", () => {
    expect(ld.name).toBe("Watch Fusion Kenya");
    expect(ld).not.toHaveProperty("alternateName");
  });

  it("is the shop, with its name, address, phone, email and pages, from the same details the contact page shows", () => {
    expect(ld["@type"]).toBe("Store");
    expect(ld.name).toBe(SITE_NAME);
    expect(ld.url).toBe(SITE_URL);
    expect(ld.telephone).toBe(`+${WHATSAPP_NUMBER}`);
    expect(ld.email).toBe(EMAIL);
    expect(ld.sameAs).toEqual([INSTAGRAM_URL, TIKTOK_URL]);
    expect(ld.address).toMatchObject({ "@type": "PostalAddress", addressLocality: "Nairobi", addressCountry: "KE" });
    expect(ld.address.streetAddress).toBe("Stanbank House, 5th Floor, Wing B, Shop 46, Moi Avenue");
  });

  it("lists the opening hours the contact page shows: Monday to Friday 8:30 to 19:00, Saturday 10:00 to 19:00, closed Sunday", () => {
    expect(OPENING_HOURS).toEqual([
      { days: "Mon to Fri", hours: "8:30am to 7pm" },
      { days: "Sat", hours: "10am to 7pm" },
      { days: "Sun", hours: "Closed" },
    ]);
    expect(ld.openingHoursSpecification).toEqual([
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:30", closes: "19:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "10:00", closes: "19:00" },
    ]);
  });

  it("still reads the address the contact page holds, so a change there is noticed here", () => {
    expect(ADDRESS_LINES).toEqual(["Stanbank House, 5th Floor, Wing B, Shop 46", "Moi Avenue, Nairobi"]);
  });
});

describe("pageShare", () => {
  it("gives a page its own address in link previews, with the shop's name and picture", () => {
    expect(pageShare("/deals")).toEqual({
      type: "website",
      locale: "en_KE",
      siteName: SITE_NAME,
      url: `${SITE_URL}/deals`,
      images: [{ url: "/share-image.png", width: 1200, height: 630, alt: `${SITE_NAME}: Wear the Moment, Own the Legacy` }],
    });
  });
});

describe("websiteJsonLd", () => {
  it("names the site and tells Google how to search it, through the shop's own search address", () => {
    const ld = websiteJsonLd() as Record<string, any>;
    expect(ld["@type"]).toBe("WebSite");
    expect(ld.name).toBe("Watch Fusion Kenya");
    expect(ld.url).toBe(SITE_URL);
    expect(ld).not.toHaveProperty("alternateName");
    expect(ld.potentialAction).toMatchObject({ "@type": "SearchAction", target: { urlTemplate: `${SITE_URL}/shop?name={search_term_string}` }, "query-input": "required name=search_term_string" });
  });
});

describe("jsonLdScript", () => {
  it("cannot be broken out of by a product name that holds a closing script tag", () => {
    const out = jsonLdScript({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("</script>");
    expect(JSON.parse(out).name).toBe("</script><script>alert(1)</script>");
  });
});

describe("return policy in the product data", () => {
  const base = { slug: "x", description: "", imageUrl: null, sku: null, brand: null, inStock: true, seoTags: [] };
  type Offer = { hasMerchantReturnPolicy?: unknown };
  const offerOf = (name: string, price: number | null = 6000) => (productJsonLd({ ...base, name, price }) as { offers?: Offer }).offers;

  it("matches the returns page: 48-hour exchange in Kenya, no money back, in store or by delivery at the shopper's cost", () => {
    expect(RETURN_POLICY).toEqual({
      "@type": "MerchantReturnPolicy",
      applicableCountry: "KE",
      returnPolicyCountry: "KE",
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: 2,
      returnMethod: ["https://schema.org/ReturnInStore", "https://schema.org/ReturnByMail"],
      returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
      refundType: "https://schema.org/ExchangeRefund",
      itemCondition: "https://schema.org/NewCondition",
      merchantReturnLink: `${SITE_URL}/return-policy`,
    });
  });

  it("never names a return fee amount, which Google forbids when the shopper pays", () => {
    expect(RETURN_POLICY).not.toHaveProperty("returnShippingFeesAmount");
  });

  it("is on the offer of watches and gifts alike", () => {
    for (const name of ["Casio MTP-V006L-1B Black Dial Leather Strap Men's Watch", "Executive Gift Box", "Pearl Necklace"]) {
      expect(offerOf(name)?.hasMerchantReturnPolicy).toBe(RETURN_POLICY);
    }
  });

  it("says a flower box or a gift with real roses cannot be returned", () => {
    for (const name of ["LOVE Gift Box with Six Roses and Jewellery Slot", "Necklace Set and LOVE Rose Gift Box Bundle", "Christmas Flower Box"]) {
      expect(offerOf(name)?.hasMerchantReturnPolicy).toBe(NO_RETURN_POLICY);
    }
    expect(NO_RETURN_POLICY.returnPolicyCategory).toBe("https://schema.org/MerchantReturnNotPermitted");
  });

  it("does not mistake rose gold for flowers", () => {
    for (const name of ["Poedagar 719 Rose Gold Faceted Dial Ladies' Watch", "Naviforce NF5042 Ladies' Watch, Gold or Rose-Gold", "Poedagar 312 Rosegold Ladies' Watch"]) {
      expect(hasRealFlowers(name)).toBe(false);
      expect(offerOf(name)?.hasMerchantReturnPolicy).toBe(RETURN_POLICY);
    }
  });

  it("has nowhere to go when the product has no price, and so no offer", () => {
    expect(offerOf("Pearl Necklace", null)).toBeUndefined();
  });
});
