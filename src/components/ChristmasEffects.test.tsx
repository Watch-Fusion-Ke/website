import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ChristmasEffects from "@/components/ChristmasEffects";

describe("ChristmasEffects", () => {
  it("is a hidden-from-screen-readers layer holding one canvas and nothing else", () => {
    const html = renderToStaticMarkup(<ChristmasEffects />);
    expect(html).toMatch(/^<div[^>]*aria-hidden="true"[^>]*data-christmas-effects="true"[^>]*><canvas[^>]*><\/canvas><\/div>$/);
  });
});
