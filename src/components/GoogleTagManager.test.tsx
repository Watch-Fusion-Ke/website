import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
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
    expect(gtmEnabled(undefined)).toBe(false);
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
