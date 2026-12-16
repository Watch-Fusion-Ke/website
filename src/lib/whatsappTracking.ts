// Tells Google Tag Manager when a shopper leaves for WhatsApp, so the shop's ads can count a WhatsApp chat as a result.
// The page only adds an event to the data layer. Which tags fire on it (for example a Google Ads conversion) is set up in
// the Tag Manager container, so no ad account ID lives in this repo. Tag Manager loads on the live site only, so on the
// preview and locally the events stay in the page and go nowhere.

export const WHATSAPP_CLICK_EVENT = "whatsapp_click";

// Where the shopper started the chat: any link to WhatsApp, or the gift voucher form, which hands off without a link.
export type WhatsAppSource = "link" | "gift_voucher";

type DataLayerHost = { dataLayer?: unknown[] };

const WHATSAPP_HOSTS = new Set(["wa.me", "api.whatsapp.com", "web.whatsapp.com", "whatsapp.com", "www.whatsapp.com"]);

export const isWhatsAppUrl = (href: string | null | undefined): boolean => {
  if (!href) return false;
  try {
    return WHATSAPP_HOSTS.has(new URL(href).hostname.toLowerCase());
  } catch {
    return false;
  }
};

// Adds one event to the page's data layer, starting the layer if Tag Manager has not loaded yet.
// It never throws: a failure here must never stop a shopper from reaching WhatsApp.
export const reportWhatsAppClick = (host: DataLayerHost, source: WhatsAppSource): void => {
  try {
    host.dataLayer = host.dataLayer || [];
    host.dataLayer.push({ event: WHATSAPP_CLICK_EVENT, whatsapp_source: source });
  } catch {
    // Reporting is optional; the chat still opens.
  }
};

type LinkLike = { href?: string; getAttribute?: (name: string) => string | null };
type ClickTargetLike = { closest?: (selector: string) => LinkLike | null };

// The WhatsApp link a click landed on, if any. A click on the icon inside a link still counts.
export const whatsAppLinkFrom = (target: unknown): LinkLike | null => {
  const closest = (target as ClickTargetLike | null)?.closest;
  if (typeof closest !== "function") return null;
  const link = closest.call(target, "a[href]");
  const href = link?.href ?? link?.getAttribute?.("href");
  return link && isWhatsAppUrl(href) ? link : null;
};

// Listens once on the whole page, so every WhatsApp link (floating button, Order on WhatsApp, footer, contact page)
// is counted without changing each one. Returns a function that stops listening.
export const trackWhatsAppLinks = (
  page: Pick<EventTarget, "addEventListener" | "removeEventListener">,
  host: DataLayerHost
): (() => void) => {
  const onClick = (event: Event) => {
    if (whatsAppLinkFrom(event.target)) reportWhatsAppClick(host, "link");
  };
  page.addEventListener("click", onClick, { capture: true, passive: true });
  return () => page.removeEventListener("click", onClick, { capture: true });
};
