export const VOUCHER_POPUP_KEY = "wf-voucher-popup";
export const VOUCHER_POPUP_FREQUENCY = 14 * 24 * 60 * 60 * 1000;
// Long enough to see the page first.
export const VOUCHER_POPUP_DELAY = 6000;
export const VOUCHER_PAGE = "/gift-vouchers";

// Never over a shopper who is paying, signing in or already on the voucher page.
export const excludesVoucherPopup = (pathname: string): boolean =>
  [VOUCHER_PAGE, "/cart", "/checkout", "/login", "/profile", "/orders", "/success", "/account", "/members"].some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );

type PromoStorage = Pick<Storage, "getItem" | "setItem">;
// The accessor is called inside try/catch because the localStorage getter itself can throw.
export type PromoStorageAccess = () => PromoStorage;

export function shouldShowVoucherPopup(storage: PromoStorageAccess, now = Date.now()): boolean {
  try {
    const value = storage().getItem(VOUCHER_POPUP_KEY);
    if (!value) return true;
    const previous = Number(value);
    return !Number.isFinite(previous) || previous > now || now - previous >= VOUCHER_POPUP_FREQUENCY;
  } catch {
    return true;
  }
}

export function recordVoucherPopup(storage: PromoStorageAccess, now = Date.now()): void {
  try {
    storage().setItem(VOUCHER_POPUP_KEY, String(now));
  } catch {
    // Storage is blocked: the popup still opens only once until the page is reloaded.
  }
}
