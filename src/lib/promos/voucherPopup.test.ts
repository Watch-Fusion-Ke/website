import { describe, expect, it } from "vitest";
import {
  excludesVoucherPopup, recordVoucherPopup, shouldShowVoucherPopup, VOUCHER_POPUP_FREQUENCY,
} from "./voucherPopup";

const memory = () => {
  const data = new Map<string, string>();
  return () => ({ getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v); } });
};

describe("voucher popup rules", () => {
  it("shows once, then again only after 14 days", () => {
    const storage = memory();
    const now = Date.parse("2026-12-28T09:00:00+03:00");
    expect(shouldShowVoucherPopup(storage, now)).toBe(true);
    recordVoucherPopup(storage, now);
    expect(shouldShowVoucherPopup(storage, now + VOUCHER_POPUP_FREQUENCY - 1)).toBe(false);
    expect(shouldShowVoucherPopup(storage, now + VOUCHER_POPUP_FREQUENCY)).toBe(true);
  });

  it("survives blocked storage", () => {
    const blocked = () => { throw new Error("blocked"); };
    expect(shouldShowVoucherPopup(blocked)).toBe(true);
    expect(() => recordVoucherPopup(blocked)).not.toThrow();
  });

  it.each(["/cart", "/checkout", "/login", "/profile", "/orders/1", "/success", "/gift-vouchers"])("stays away from %s", (path) => {
    expect(excludesVoucherPopup(path)).toBe(true);
  });

  it.each(["/", "/shop", "/shop/christmas-gift-packages", "/contact", "/cartier-watch"])("is allowed on %s", (path) => {
    expect(excludesVoucherPopup(path)).toBe(false);
  });
});
