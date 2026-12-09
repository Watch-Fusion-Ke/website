import type { Metadata } from "next";
import type { products } from "@wix/stores";
import { decodeHTMLStrict } from "entities";
import { openingProductPrice } from "@/lib/productPrice";
import { ADDRESS_LINES, EMAIL, INSTAGRAM_URL, TIKTOK_URL, WHATSAPP_NUMBER } from "@/lib/contact";
import { seoOf, type SeoTag } from "@/lib/categoryPages";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Search results and link previews share the same copy. The four reviewed product quick wins below take priority;
// other products keep the shop's SEO wording from Wix, then fall back to their own descriptions.

const decodeEntities = (text: string): string =>
  text.replace(/&(?:#(\d{1,7})|#x([0-9a-f]{1,6})|([a-z][a-z0-9]{1,31}));/gi, (whole, dec, hex, name) => {
    if (name) return decodeHTMLStrict(whole);
    const code = dec ? parseInt(dec, 10) : parseInt(hex, 16);
    return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : whole;
  });

// The words of a piece of HTML as one line of plain text. Paragraphs, list items and line breaks become spaces, so words never run together.
export const plainText = (html: string | null | undefined): string =>
  decodeEntities(
    (html ?? "")
      .replace(/<\/(p|li|ul|ol|div|h[1-6])>|<br\s*\/?>/gi, " ")
      // A tag starts with "<" and a letter (or "/", "!", "?") and ends at the next ">" with no "<" between, so a bare "<" in a sentence
      // stays text, and the scan can never run on past the next "<".
      .replace(/<[/!?]?[a-zA-Z][^<>]*>|<![^<>]*>/g, " ")
  )
    .replace(/\s+/g, " ")
    .trim();

const MAX_DESCRIPTION = 155;
const SHORTEST_SENTENCE = 60;

// A line short enough for a search result: the last whole sentence that fits, or else the last whole word with an ellipsis.
export const summarise = (text: string, max = MAX_DESCRIPTION): string => {
  if (text.length <= max) return text;
  const head = text.slice(0, max);
  let end = -1;
  for (const mark of [". ", "! ", "? "]) end = Math.max(end, head.lastIndexOf(mark));
  if (end >= SHORTEST_SENTENCE) return head.slice(0, end + 1);
  const words = head.slice(0, head.lastIndexOf(" ")).replace(/[\s,;:.\-–]+$/, "");
  return `${words}…`;
};

export type ProductSeo = {
  name: string;
  slug: string;
  description?: string | null;
  seoTags?: SeoTag[];
  imageUrl?: string | null;
  imageUrls?: string[];
  sku?: string | null;
  brand?: string | null;
  price?: number | null;
  inStock?: boolean;
};

// Shared by product metadata, JSON-LD and the Merchant feed, including the opening price before options are chosen.
export const productSeoOf = (product: products.Product, slug = product.slug ?? ""): ProductSeo => {
  const openingPrice = openingProductPrice(product);
  return {
    name: product.name ?? "",
    slug,
    description: product.description,
    seoTags: product.seoData?.tags as SeoTag[] | undefined,
    imageUrl: product.media?.mainMedia?.image?.url ?? null,
    imageUrls: (product.media?.items ?? []).flatMap((item) => item?.image?.url ? [item.image.url] : []),
    sku: product.sku,
    brand: product.brand,
    price: openingPrice.discountedPrice || openingPrice.price || null,
    inStock: Boolean(product.stock?.inStock),
  };
};

// The brands the shop sells. Many products have no brand entered in the store, but their names start with it.
const BRANDS = ["Casio", "Naviforce", "Curren", "Poedagar", "Olevs", "Hannah Martin", "Reward", "Crrju", "Wwoor", "Benyar", "Tomi"];

// A name that starts with a brand but is a box, a gift or a spare part is not that brand's watch.
const NOT_A_WATCH = /\b(gifts?|box(?:es)?|packages?|packs?|straps?|bands?|batter(?:y|ies)|cards?|spare|replacement)\b/i;

// "Silicone Strap Watch" and "Leather Strap Date Watch" are watches described by their strap: a strap or band word with "watch"
// or "wristwatch" at most two words later is not an accessory. A strap followed by a linking word ("Straps for Watch",
// "Strap Fits Casio Watch", "Strap to Watch") still is; "for men", "for ladies" and the like describe the watch.
const LINK_AFTER_STRAP = "(?:for(?!\\s+(?:men|women|ladies|him|her|kids|boys|girls)\\b)|fits?|to|with|compatible)\\b";
const STRAP_OF_A_WATCH_SOURCE =
  `\\b(?:straps?|bands?)\\b(?!\\s+${LINK_AFTER_STRAP})(?=(?:\\s+[\\w'\u2019-]+){0,2}\\s+(?:wrist)?watch(?:es)?\\b)`;
// A fresh expression per call, so no match position is ever carried over from one name to the next.
const withoutStrapOfAWatch = (name: string) => name.replace(new RegExp(STRAP_OF_A_WATCH_SOURCE, "gi"), "");

export const brandOf = (name: string, brand?: string | null): string | undefined => {
  const entered = brand?.trim();
  if (entered) return entered;
  const start = name.replace(/\s+/g, " ").trim();
  if (NOT_A_WATCH.test(withoutStrapOfAWatch(start))) return undefined;
  const lower = start.toLowerCase();
  // Longest first, so a longer brand is never hidden behind a shorter one that begins the same way.
  return [...BRANDS]
    .sort((x, y) => y.length - x.length)
    .find((b) => new RegExp(`^${b.toLowerCase()}(?=[\\s:\\-]|$)`).test(lower));
};

const productUrl = (slug: string) => `${SITE_URL}/${slug}`;

// The terms on /return-policy, written the way Google reads them: exchange (no money back) within 48 hours, in store or by
// delivery, and the shopper pays the delivery. The 48 hours is the time to tell the shop; Google's closest field is the return window.
// Watches and gifts are covered; an engraved item is not, which the linked page says. Real flowers cannot be exchanged at all.
// Values from Google's docs:
// https://developers.google.com/search/docs/appearance/structured-data/return-policy
// https://developers.google.com/search/docs/appearance/structured-data/merchant-listing
export const RETURN_POLICY = {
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
} as const;

export const NO_RETURN_POLICY = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "KE",
  returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
  merchantReturnLink: `${SITE_URL}/return-policy`,
} as const;

// A flower box or a gift with real roses. "Rose gold" is a colour, not a flower.
export const hasRealFlowers = (name: string): boolean =>
  /\b(flowers?|bouquets?|roses)\b/i.test(name) || /\brose\b(?![\s-]*gold)/i.test(name);

// Model and feature wording verified against Catalog V3 on 26 November 2026.
// Selection and delivery evidence: docs/product-seo-quick-wins.md. Prices always come from the current product.
const QUICK_WIN_PRODUCTS: Record<string, { model: string; watch: string; features: string }> = {
  "olevs-1112": { model: "Olevs 1112", watch: "Olevs 1112 digital watch", features: "TPU strap and alarm. " },
  "hannah-martin-hm-cz32-rose-gold-mesh-ladies-watch": {
    model: "Hannah Martin HM-CZ32", watch: "Hannah Martin HM-CZ32 rose gold mesh watch", features: "",
  },
  "poedagar-924": { model: "Poedagar 924", watch: "Poedagar 924 men's watch", features: "Steel strap and date. " },
  "curren-8472": { model: "Curren 8472", watch: "Curren 8472 men's watch", features: "Steel strap and date. " },
};

const productSeoCopy = (p: ProductSeo): { title: string | null; description: string | null } => {
  const copy = Object.prototype.hasOwnProperty.call(QUICK_WIN_PRODUCTS, p.slug) ? QUICK_WIN_PRODUCTS[p.slug] : undefined;
  // If Wix has no usable price, retain the existing SEO fallback rather than publishing an assumed amount.
  if (!copy || p.price == null || !Number.isFinite(p.price) || p.price <= 0) return seoOf(p.seoTags);
  const price = `KES ${new Intl.NumberFormat("en-KE", { minimumFractionDigits: Number.isInteger(p.price) ? 0 : 2, maximumFractionDigits: 2 }).format(p.price)}`;
  return {
    title: `${copy.model} Price in Kenya: ${price} | ${SITE_NAME}`,
    description: `Buy the ${copy.watch} in Kenya for ${price}. ${copy.features}Nairobi delivery; elsewhere in Kenya, ask on WhatsApp.`,
  };
};

const productDescription = (p: ProductSeo): string => {
  const seo = productSeoCopy(p);
  return seo.description || summarise(plainText(p.description)) || `Buy ${p.name} at ${SITE_NAME}. Genuine watches with delivery across Nairobi and Kenya.`;
};

export const productMetadata = (p: ProductSeo): Metadata => {
  const seo = productSeoCopy(p);
  const description = productDescription(p);
  const shareTitle = seo.title ?? `${p.name} | ${SITE_NAME}`;
  const image = p.imageUrl ? { url: p.imageUrl, alt: p.name } : { url: "/share-image.png", alt: `${SITE_NAME}: Wear the Moment, Own the Legacy` };
  return {
    title: seo.title ? { absolute: seo.title } : p.name,
    description,
    alternates: { canonical: productUrl(p.slug) },
    openGraph: { type: "website", locale: "en_KE", siteName: SITE_NAME, title: shareTitle, description, url: productUrl(p.slug), images: [image] },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [image.url] },
  };
};

export const productJsonLd = (p: ProductSeo) => {
  const brand = brandOf(p.name, p.brand);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    url: productUrl(p.slug),
    image: p.imageUrls && p.imageUrls.length > 0 ? p.imageUrls : p.imageUrl ? [p.imageUrl] : undefined,
    description: productDescription(p),
    sku: p.sku || undefined,
    brand: brand ? { "@type": "Brand", name: brand } : undefined,
    // An offer with no price is rejected by search engines, so a product with no price has none.
    offers:
      p.price == null
        ? undefined
        : {
            "@type": "Offer",
            url: productUrl(p.slug),
            price: p.price,
            priceCurrency: "KES",
            availability: p.inStock === false ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
            hasMerchantReturnPolicy: hasRealFlowers(p.name) ? NO_RETURN_POLICY : RETURN_POLICY,
          },
  };
};

// What a page tells link previews about itself: its own address, the shop's name and the share picture. The page's own title and
// description are filled in by Next. (A page that sets this replaces the layout's, so each one asks for it.)
export const pageShare = (path: string) => ({
  type: "website" as const,
  locale: "en_KE",
  siteName: SITE_NAME,
  url: `${SITE_URL}${path}`,
  images: [{ url: "/share-image.png", width: 1200, height: 630, alt: `${SITE_NAME}: Wear the Moment, Own the Legacy` }],
});

export const breadcrumbJsonLd = (trail: { name: string; path: string }[]): object => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map((step, i) => ({ "@type": "ListItem", position: i + 1, name: step.name, item: `${SITE_URL}${step.path}` })),
});

// The shop, from the same details the Contact page shows. The opening hours below are written out as the schema wants them; a test
// holds them to the hours on the Contact page.
const [street = "", place = ""] = ADDRESS_LINES;
const [road = "", city = "Nairobi"] = place.split(",").map((part) => part.trim());

export const organizationJsonLd = (): object => ({
  "@context": "https://schema.org",
  "@type": "Store",
  "@id": `${SITE_URL}/#store`,
  name: SITE_NAME,
  url: SITE_URL,
  image: `${SITE_URL}/share-image.png`,
  logo: `${SITE_URL}/apple-icon.png`,
  description: "Premium watches and watch gifts in Nairobi, with delivery across Kenya.",
  telephone: `+${WHATSAPP_NUMBER}`,
  email: EMAIL,
  currenciesAccepted: "KES",
  address: { "@type": "PostalAddress", streetAddress: `${street}, ${road}`, addressLocality: city, addressCountry: "KE" },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:30", closes: "19:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "10:00", closes: "19:00" },
  ],
  sameAs: [INSTAGRAM_URL, TIKTOK_URL],
});

export const websiteJsonLd = (): object => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/shop?name={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
});

// The text to put inside a script tag. A "<" is written as its code, so a product name can never close the tag early.
export const jsonLdScript = (data: object): string => JSON.stringify(data).replace(/</g, "\\u003c");
