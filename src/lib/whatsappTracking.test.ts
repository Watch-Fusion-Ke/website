import { describe, expect, it } from "vitest";
import {
  WHATSAPP_CLICK_EVENT,
  isWhatsAppUrl,
  reportWhatsAppClick,
  trackWhatsAppLinks,
  whatsAppLinkFrom,
} from "@/lib/whatsappTracking";
import { WHATSAPP_URL } from "@/lib/contact";
import { orderUrl } from "@/lib/whatsappOrder";

const clickOn = (target: unknown) => {
  const event = new Event("click");
  Object.defineProperty(event, "target", { value: target });
  return event;
};

const linkTo = (href: string) => {
  const link = { href, getAttribute: () => href };
  return { closest: (selector: string) => (selector === "a[href]" ? link : null) };
};

describe("isWhatsAppUrl", () => {
  it("knows the shop's own WhatsApp links", () => {
    expect(isWhatsAppUrl(WHATSAPP_URL)).toBe(true);
    expect(isWhatsAppUrl(orderUrl({ name: "Test watch", price: 3000, url: "https://www.watchfusionkenya.com/test" }))).toBe(true);
    expect(isWhatsAppUrl("https://api.whatsapp.com/send?phone=1")).toBe(true);
  });

  it("ignores other links and broken values", () => {
    expect(isWhatsAppUrl("https://www.watchfusionkenya.com/shop")).toBe(false);
    expect(isWhatsAppUrl("https://wa.me.example.com/1")).toBe(false);
    expect(isWhatsAppUrl("/contact")).toBe(false);
    expect(isWhatsAppUrl("")).toBe(false);
    expect(isWhatsAppUrl(null)).toBe(false);
  });
});

describe("reportWhatsAppClick", () => {
  it("starts the data layer when Tag Manager has not loaded", () => {
    const host: { dataLayer?: unknown[] } = {};
    reportWhatsAppClick(host, "link");
    expect(host.dataLayer).toEqual([{ event: WHATSAPP_CLICK_EVENT, whatsapp_source: "link" }]);
  });

  it("adds to an existing data layer", () => {
    const host = { dataLayer: [{ event: "gtm.js" }] as unknown[] };
    reportWhatsAppClick(host, "gift_voucher");
    expect(host.dataLayer).toEqual([{ event: "gtm.js" }, { event: WHATSAPP_CLICK_EVENT, whatsapp_source: "gift_voucher" }]);
  });

  it("never throws, so the chat still opens", () => {
    const host = { dataLayer: { push: () => { throw new Error("blocked"); } } as unknown as unknown[] };
    expect(() => reportWhatsAppClick(host, "link")).not.toThrow();
  });
});

describe("whatsAppLinkFrom", () => {
  it("finds the WhatsApp link a click landed in", () => {
    expect(whatsAppLinkFrom(linkTo(WHATSAPP_URL))).not.toBeNull();
  });

  it("ignores other links, plain text and missing targets", () => {
    expect(whatsAppLinkFrom(linkTo("https://www.watchfusionkenya.com/cart"))).toBeNull();
    expect(whatsAppLinkFrom({ closest: () => null })).toBeNull();
    expect(whatsAppLinkFrom({})).toBeNull();
    expect(whatsAppLinkFrom(null)).toBeNull();
  });
});

describe("trackWhatsAppLinks", () => {
  it("reports each click on a WhatsApp link and nothing else", () => {
    const page = new EventTarget();
    const host: { dataLayer?: unknown[] } = {};
    trackWhatsAppLinks(page, host);
    page.dispatchEvent(clickOn(linkTo(WHATSAPP_URL)));
    page.dispatchEvent(clickOn(linkTo("https://www.watchfusionkenya.com/shop")));
    page.dispatchEvent(clickOn(linkTo(WHATSAPP_URL)));
    expect(host.dataLayer).toEqual([
      { event: WHATSAPP_CLICK_EVENT, whatsapp_source: "link" },
      { event: WHATSAPP_CLICK_EVENT, whatsapp_source: "link" },
    ]);
  });

  it("stops listening when asked", () => {
    const page = new EventTarget();
    const host: { dataLayer?: unknown[] } = {};
    const stop = trackWhatsAppLinks(page, host);
    stop();
    page.dispatchEvent(clickOn(linkTo(WHATSAPP_URL)));
    expect(host.dataLayer).toBeUndefined();
  });
});
