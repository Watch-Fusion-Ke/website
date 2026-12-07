import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import GoogleTagManager, { GTM_ID, GTM_SNIPPET, gtmEnabled } from "@/components/GoogleTagManager";

describe("GoogleTagManager", () => {
  it("uses the shop's container", () => {
    expect(GTM_ID).toBe("GTM-WKVRTH9Q");
    expect(GTM_SNIPPET).toContain(`'dataLayer','${GTM_ID}'`);
    expect(GTM_SNIPPET).toContain("https://www.googletagmanager.com/gtm.js?id=");
  });

  it("starts the container with the gtm.js event Tag Manager waits for", () => {
    expect(GTM_SNIPPET).toContain("'gtm.start'");
    expect(GTM_SNIPPET).toContain("event:'gtm.js'");
  });

  it("runs on the live site only, never on previews or local builds", () => {
    expect(gtmEnabled("production")).toBe(true);
    expect(gtmEnabled("preview")).toBe(false);
    expect(gtmEnabled("development")).toBe(false);
  });

  describe("reading VERCEL_ENV when no value is passed", () => {
    afterEach(() => vi.unstubAllEnvs());

    it("is on in a Vercel production deployment", () => {
      vi.stubEnv("VERCEL_ENV", "production");
      expect(gtmEnabled()).toBe(true);
    });

    it("is off on a Vercel preview", () => {
      vi.stubEnv("VERCEL_ENV", "preview");
      expect(gtmEnabled()).toBe(false);
    });

    it("is off outside Vercel, where VERCEL_ENV is not set", () => {
      vi.stubEnv("VERCEL_ENV", undefined);
      expect(gtmEnabled()).toBe(false);
    });
  });

  it("renders nothing when switched off", () => {
    expect(renderToStaticMarkup(<GoogleTagManager enabled={false} />)).toBe("");
  });

  it("renders the no-script fallback when switched on", () => {
    const html = renderToStaticMarkup(<GoogleTagManager enabled />);
    expect(html).toContain("<noscript>");
    expect(html).toContain(`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`);
  });

  it("is placed at the top of the body in the root layout", () => {
    const layout = readFileSync("src/app/layout.tsx", "utf8");
    expect(layout).toMatch(/<body[^>]*>\s*<GoogleTagManager \/>/);
  });
});
