import { describe, expect, it } from "vitest";
import { GIFT_ART, pickArt } from "@/lib/christmas/art";

describe("GIFT_ART", () => {
  it("has ten pieces, each a complete square SVG with its own id", () => {
    expect(GIFT_ART).toHaveLength(10);
    expect(new Set(GIFT_ART.map((art) => art.id)).size).toBe(10);
    for (const art of GIFT_ART) {
      expect(art.svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"')).toBe(true);
      expect(art.svg.endsWith("</svg>")).toBe(true);
      expect(art.svg).not.toContain("undefined");
    }
  });

  it("covers every way of falling", () => {
    expect(new Set(GIFT_ART.map((art) => art.motion))).toEqual(new Set(["tumble", "swing", "flutter", "spin"]));
  });
});

describe("pickArt", () => {
  it("returns every piece over many draws", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 1000; i += 1) seen.add(pickArt(() => (i + 0.5) / 1000).id);
    expect(seen.size).toBe(10);
  });

  it("stays in range at the edges of the random source", () => {
    expect(pickArt(() => 0).id).toBe(GIFT_ART[0].id);
    expect(pickArt(() => 0.999999).id).toBe(GIFT_ART[GIFT_ART.length - 1].id);
  });
});
