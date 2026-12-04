import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  armCorporatePopup, bindCorporateDismissals, excludesCorporatePopup, isXmasCorporateActive,
  onXmasCorporateEnd, recordCorporateVisit, shouldShowCorporatePopup,
  XMAS_CORPORATE_END, XMAS_CORPORATE_FREQUENCY, XMAS_CORPORATE_KEY,
  XMAS_CORPORATE_MESSAGE, XMAS_CORPORATE_WHATSAPP,
} from "./xmasCorporate";

const NOW = Date.parse("2026-12-04T09:00:00+03:00");
const memory = (value: string | null = null) => {
  const storage = { getItem: vi.fn(() => value), setItem: vi.fn((_key: string, next: string) => { value = next; }) };
  return { storage, access: () => storage };
};

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(NOW); });
afterEach(() => { vi.useRealTimers(); });

describe("corporate promotion dates and links", () => {
  it("ends at midnight in Nairobi, including for shoppers in another timezone", () => {
    expect(isXmasCorporateActive(Date.parse("2026-12-31T20:59:59.999Z"))).toBe(true);
    expect(isXmasCorporateActive(Date.parse("2026-12-31T21:00:00Z"))).toBe(false);
    expect(isXmasCorporateActive(Date.parse("2027-01-02T00:00:00Z"))).toBe(false);
  });

  it("uses the exact approved WhatsApp message", () => {
    expect(new URL(XMAS_CORPORATE_WHATSAPP).searchParams.get("text")).toBe(XMAS_CORPORATE_MESSAGE);
    expect(new URL(XMAS_CORPORATE_WHATSAPP).hostname).toBe("wa.me");
  });

  it("expires an already open page at the deadline without overflowing long browser timers", () => {
    const expire = vi.fn();
    const stop = onXmasCorporateEnd(expire);
    vi.advanceTimersByTime(XMAS_CORPORATE_END - NOW - 1);
    expect(expire).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(expire).toHaveBeenCalledOnce();
    stop();
  });

  it("cleans up expiry timers when the component unmounts", () => {
    const expire = vi.fn();
    onXmasCorporateEnd(expire)();
    vi.advanceTimersByTime(XMAS_CORPORATE_END - NOW);
    expect(expire).not.toHaveBeenCalled();
  });
});

describe("14-day frequency", () => {
  it("shows a first visit, suppresses a recent visit, and allows it again after 14 days", () => {
    const { access, storage } = memory();
    expect(shouldShowCorporatePopup(access)).toBe(true);
    recordCorporateVisit(access);
    expect(storage.setItem).toHaveBeenCalledWith(XMAS_CORPORATE_KEY, String(NOW));
    expect(shouldShowCorporatePopup(access, NOW + XMAS_CORPORATE_FREQUENCY - 1)).toBe(false);
    expect(shouldShowCorporatePopup(access, NOW + XMAS_CORPORATE_FREQUENCY)).toBe(true);
  });

  it("tolerates blocked storage getters, reads and writes", () => {
    const getter = () => { throw new Error("blocked getter"); };
    const methods = () => ({ getItem: () => { throw new Error("blocked read"); }, setItem: () => { throw new Error("blocked write"); } });
    for (const access of [getter, methods]) {
      expect(shouldShowCorporatePopup(access)).toBe(true);
      expect(() => recordCorporateVisit(access)).not.toThrow();
    }
  });

  it("does not revive an expired promotion when storage is missing or broken", () => {
    expect(shouldShowCorporatePopup(memory().access, XMAS_CORPORATE_END)).toBe(false);
    expect(shouldShowCorporatePopup(() => { throw new Error("blocked"); }, XMAS_CORPORATE_END)).toBe(false);
  });

  it("recovers from malformed and future timestamps", () => {
    expect(shouldShowCorporatePopup(memory("not a timestamp").access)).toBe(true);
    expect(shouldShowCorporatePopup(memory(String(NOW + 1000)).access)).toBe(true);
  });
});

describe("route exclusions", () => {
  it.each(["/cart", "/checkout", "/login", "/login/callback", "/profile", "/orders/id", "/success", "/account/settings", "/members/login"])("does not interrupt %s", (route) => {
    expect(excludesCorporatePopup(route)).toBe(true);
  });
  it.each(["/", "/shop", "/shop/christmas-gift-packages", "/contact", "/cartier-watch"])("allows the promotion on %s", (route) => {
    expect(excludesCorporatePopup(route)).toBe(false);
  });
});

describe("timer or first-scroll trigger", () => {
  it("opens at four seconds, once only", () => {
    const target = new EventTarget(), open = vi.fn();
    armCorporatePopup(target, () => true, open);
    vi.advanceTimersByTime(3999);expect(open).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);expect(open).toHaveBeenCalledOnce();
    target.dispatchEvent(new Event("scroll"));vi.advanceTimersByTime(8000);
    expect(open).toHaveBeenCalledOnce();
  });
  it("opens on scroll before the timer and prevents the timer from opening it again", () => {
    const target = new EventTarget(), open = vi.fn();
    armCorporatePopup(target, () => true, open);
    target.dispatchEvent(new Event("scroll"));target.dispatchEvent(new Event("scroll"));
    vi.advanceTimersByTime(4000);expect(open).toHaveBeenCalledOnce();
  });
  it("rechecks eligibility at the trigger and cancels triggers during navigation", () => {
    const target = new EventTarget(), open = vi.fn();
    armCorporatePopup(target, () => false, open);
    vi.advanceTimersByTime(4000);expect(open).not.toHaveBeenCalled();
    armCorporatePopup(target, () => true, open)();
    target.dispatchEvent(new Event("scroll"));vi.advanceTimersByTime(4000);
    expect(open).not.toHaveBeenCalled();
  });
  it("uses the once-per-page guard even when storage throws", () => {
    let shown = false;
    const open = vi.fn(() => { shown = true; });
    const target = new EventTarget();
    const blocked = () => { throw new Error("blocked"); };
    const eligible = () => !shown && shouldShowCorporatePopup(blocked);
    armCorporatePopup(target, eligible, open);vi.advanceTimersByTime(4000);
    armCorporatePopup(target, eligible, open);target.dispatchEvent(new Event("scroll"));
    expect(open).toHaveBeenCalledOnce();
  });
});

describe("dismissal actions", () => {
  class Dialog extends EventTarget {
    getBoundingClientRect() { return { left: 100, right: 500, top: 100, bottom: 700 }; }
  }
  const clickAt = (x: number, y: number) => Object.assign(new Event("click"), { clientX: x, clientY: y });

  it("records dismissal through X, native Escape cancellation and backdrop click", () => {
    const dialog = new Dialog(), close = new EventTarget();
    const { access, storage } = memory();
    const dismiss = vi.fn(() => recordCorporateVisit(access));
    const stop = bindCorporateDismissals(dialog as unknown as HTMLDialogElement, close, dismiss);
    close.dispatchEvent(new Event("click"));
    const escape = new Event("cancel", { cancelable: true });
    dialog.dispatchEvent(escape);
    expect(escape.defaultPrevented).toBe(true);
    dialog.dispatchEvent(clickAt(50, 50));
    expect(dismiss).toHaveBeenCalledTimes(3);
    expect(storage.setItem).toHaveBeenCalledTimes(3);
    dialog.dispatchEvent(clickAt(200, 200));
    expect(dismiss).toHaveBeenCalledTimes(3);
    stop();close.dispatchEvent(new Event("click"));
    expect(dismiss).toHaveBeenCalledTimes(3);
  });

  it("cycles Tab and Shift+Tab at the dialog boundaries", () => {
    const dialog = new Dialog();
    const document = { activeElement: dialog as object };
    const controls = Array.from({ length: 3 }, () => ({
      getClientRects: () => [{}],
      focus: vi.fn(),
    }));
    Object.assign(dialog, { ownerDocument: document, querySelectorAll: () => controls });
    bindCorporateDismissals(dialog as unknown as HTMLDialogElement, new EventTarget(), vi.fn());
    const tab = (shiftKey = false) => Object.assign(new Event("keydown", { cancelable: true }), { key: "Tab", shiftKey });
    const initial = tab();dialog.dispatchEvent(initial);
    expect(initial.defaultPrevented).toBe(true);
    expect(controls[0].focus).toHaveBeenCalledOnce();
    document.activeElement = controls[2];dialog.dispatchEvent(tab());
    expect(controls[0].focus).toHaveBeenCalledTimes(2);
    document.activeElement = controls[0];dialog.dispatchEvent(tab(true));
    expect(controls[2].focus).toHaveBeenCalledOnce();
    document.activeElement = controls[1];const middle = tab();dialog.dispatchEvent(middle);
    expect(middle.defaultPrevented).toBe(false);
  });
});
