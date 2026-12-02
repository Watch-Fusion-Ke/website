import { describe, expect, it } from "vitest";
import { GIFT_ART, SANTA, pickArt } from "@/lib/christmas/art";

describe("GIFT_ART", () => {
  it("has eleven pieces with their own ids: ten drawn here and Santa from a picture file", () => {
    expect(GIFT_ART).toHaveLength(11);
    expect(new Set(GIFT_ART.map((art) => art.id)).size).toBe(11);
    for (const art of GIFT_ART) {
      if (art.id === SANTA.id) continue;
      expect(art.svg?.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"')).toBe(true);
      expect(art.svg?.endsWith("</svg>")).toBe(true);
      expect(art.svg).not.toContain("undefined");
    }
    expect(SANTA.src).toBe("/images/christmas/santa.webp");
    expect(SANTA.svg).toBeUndefined();
  });

  it("covers every way of falling, with Santa gliding and drawn larger than the gifts", () => {
    expect(new Set(GIFT_ART.map((art) => art.motion))).toEqual(new Set(["tumble", "swing", "flutter", "spin", "glide"]));
    expect(SANTA.motion).toBe("glide");
    expect(SANTA.scale).toBeGreaterThan(1);
  });

  it("makes Santa the rarest piece, so he stays a treat", () => {
    const others = GIFT_ART.filter((art) => art.id !== SANTA.id);
    expect(Math.min(...others.map((art) => art.weight))).toBeGreaterThan(SANTA.weight);
  });
});

describe("pickArt", () => {
  it("returns every piece over many draws", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 1000; i += 1) seen.add(pickArt(() => (i + 0.5) / 1000).id);
    expect(seen.size).toBe(11);
  });

  it("stays in range at the edges of the random source", () => {
    expect(pickArt(() => 0).id).toBe(GIFT_ART[0].id);
    expect(pickArt(() => 0.999999).id).toBe(GIFT_ART[GIFT_ART.length - 1].id);
  });
});
