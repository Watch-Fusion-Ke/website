import { messageUrl } from "@/lib/whatsappOrder";

export const XMAS_CORPORATE_END = Date.parse("2027-01-01T00:00:00+03:00");
export const XMAS_CORPORATE_KEY = "wf-xmas-corporate-2026";
export const XMAS_CORPORATE_FREQUENCY = 14 * 24 * 60 * 60 * 1000;
export const XMAS_CORPORATE_TITLE = "Christmas Gifts for Your Team";
export const XMAS_CORPORATE_MESSAGE = "Hello Watch Fusion, I'd like to place a corporate/bulk Christmas order and request an official invoice and eTIMS-compliant receipt.";
export const XMAS_CORPORATE_WHATSAPP = messageUrl(XMAS_CORPORATE_MESSAGE);
// The existing Christmas category, also used by the seasonal homepage selection.
export const XMAS_CORPORATE_SHOP = "/shop/christmas-gift-packages";
export const XMAS_CORPORATE_DESKTOP_COPY = "Did you know you can request an official invoice and an eTIMS-compliant receipt for your corporate and bulk orders?";
export const XMAS_CORPORATE_MOBILE_COPY = "Request an official invoice and eTIMS-compliant receipt for corporate and bulk orders.";

export const isXmasCorporateActive = (now = Date.now()): boolean => now < XMAS_CORPORATE_END;

export const excludesCorporatePopup = (pathname: string): boolean =>
  ["/cart", "/checkout", "/login", "/profile", "/orders", "/success", "/account", "/members"].some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );

type PromoStorage = Pick<Storage, "getItem" | "setItem">;
export type PromoStorageAccess = () => PromoStorage;

// The accessor stays inside try/catch because the localStorage getter itself can throw.
export function shouldShowCorporatePopup(storage: PromoStorageAccess, now = Date.now()): boolean {
  if (!isXmasCorporateActive(now)) return false;
  try {
    const value = storage().getItem(XMAS_CORPORATE_KEY);
    if (!value) return true;
    const previous = Number(value);
    return !Number.isFinite(previous) || previous > now || now - previous >= XMAS_CORPORATE_FREQUENCY;
  } catch {
    return true;
  }
}

export function recordCorporateVisit(storage: PromoStorageAccess, now = Date.now()): void {
  try {
    storage().setItem(XMAS_CORPORATE_KEY, String(now));
  } catch {
    // The once-per-page ref in the root-mounted popup still prevents another opening.
  }
}

export function armCorporatePopup(target: EventTarget, eligible: () => boolean, open: () => void): () => void {
  let fired = false;
  const cleanup = () => {
    clearTimeout(timer);
    target.removeEventListener("scroll", trigger);
  };
  const trigger = () => {
    if (fired) return;
    fired = true;
    cleanup();
    if (eligible()) open();
  };
  const timer = setTimeout(trigger, 4000);
  target.addEventListener("scroll", trigger, { passive: true, once: true });
  return cleanup;
}

// December can be longer than a browser's maximum timeout, so long-lived tabs re-arm safely.
export function onXmasCorporateEnd(expire: () => void): () => void {
  let timer: ReturnType<typeof setTimeout>;
  const check = () => {
    const remaining = XMAS_CORPORATE_END - Date.now();
    if (remaining <= 0) expire();
    else timer = setTimeout(check, Math.min(remaining, 2_147_483_647));
  };
  check();
  return () => clearTimeout(timer);
}

export function bindCorporateDismissals(dialog: HTMLDialogElement, closeButton: EventTarget, dismiss: () => void): () => void {
  const cancel = (event: Event) => {
    event.preventDefault();
    dismiss();
  };
  const backdrop = (event: Event) => {
    if (event.target !== dialog) return;
    const { clientX, clientY } = event as MouseEvent;
    const bounds = dialog.getBoundingClientRect();
    if (clientX < bounds.left || clientX > bounds.right || clientY < bounds.top || clientY > bounds.bottom) dismiss();
  };
  const tab = (event: Event) => {
    const key = event as KeyboardEvent;
    if (key.key !== "Tab") return;
    const controls = Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'))
      .filter((element) => element.getClientRects().length > 0);
    const first = controls[0], last = controls[controls.length - 1];
    const focused = dialog.ownerDocument.activeElement;
    // Explicit cycling also keeps Tab from leaving the dialog for browser chrome.
    const next = key.shiftKey
      ? focused === first || focused === dialog ? last : null
      : focused === last || focused === dialog ? first : null;
    if (!first || next) {
      key.preventDefault();
      (next || dialog).focus();
    }
  };
  dialog.addEventListener("cancel", cancel);
  dialog.addEventListener("click", backdrop);
  dialog.addEventListener("keydown", tab);
  closeButton.addEventListener("click", dismiss);
  return () => {
    dialog.removeEventListener("cancel", cancel);
    dialog.removeEventListener("click", backdrop);
    dialog.removeEventListener("keydown", tab);
    closeButton.removeEventListener("click", dismiss);
  };
}
