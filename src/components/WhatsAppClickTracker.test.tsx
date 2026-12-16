import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const trackWhatsAppLinks = vi.hoisted(() => vi.fn(() => () => {}));
vi.mock("@/lib/whatsappTracking", () => ({ trackWhatsAppLinks }));
// Run effects at once, since the server renderer never runs them.
vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  useEffect: (effect: () => void) => effect(),
}));

import WhatsAppClickTracker from "@/components/WhatsAppClickTracker";

afterEach(() => {
  vi.unstubAllGlobals();
  trackWhatsAppLinks.mockClear();
});

describe("WhatsAppClickTracker", () => {
  it("draws nothing and listens on the whole page", () => {
    const page = new EventTarget();
    const win = {};
    vi.stubGlobal("document", page);
    vi.stubGlobal("window", win);
    expect(renderToStaticMarkup(<WhatsAppClickTracker />)).toBe("");
    expect(trackWhatsAppLinks).toHaveBeenCalledWith(page, win);
  });

  it("is part of every page", () => {
    const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
    expect(layout).toContain("<WhatsAppClickTracker />");
  });
});
