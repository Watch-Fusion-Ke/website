// Artwork for the Christmas layer, drawn as SVG so it stays sharp at any size and needs no image download.
// Each piece is baked once to a canvas in the browser (see sprites.ts). Colours follow the shop: navy #1E2235 and gold.

export type GiftMotion = "tumble" | "swing" | "flutter" | "spin" | "glide";

export type GiftArt = {
  id: string;
  /** Drawn here as SVG markup... */
  svg?: string;
  /** ...or a picture file in `public`, for artwork too detailed to draw in code. */
  src?: string;
  motion: GiftMotion;
  /** How often the piece is picked, relative to the others. */
  weight: number;
  /** Size against a gift box; 1 when left out. */
  scale?: number;
};

/** Santa, from an image the owner made in ChatGPT (Dec 2026). He glides and waves, larger than the gifts, and is the rarest piece. */
export const SANTA: GiftArt = { id: "santa", src: "/images/christmas/santa.webp", motion: "glide", weight: 0.6, scale: 1.5 };

const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="128" height="128">${body}</svg>`;

// A soft navy shadow under every piece, so light pieces still read on the white page.
const shadow =
  '<filter id="s" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#1e2235" flood-opacity=".3"/></filter>';

const giftBox = (body: string, bodyDark: string, lid: string, ribbon: string, ribbonDark: string) =>
  svg(
    `<defs><linearGradient id="b" x1="0" x2="1"><stop offset="0" stop-color="${body}"/><stop offset="1" stop-color="${bodyDark}"/></linearGradient>` +
      `<linearGradient id="l" x1="0" x2="1"><stop offset="0" stop-color="${lid}"/><stop offset="1" stop-color="${body}"/></linearGradient>` +
      `<linearGradient id="r" x1="0" x2="1"><stop offset="0" stop-color="${ribbon}"/><stop offset="1" stop-color="${ribbonDark}"/></linearGradient>${shadow}</defs>` +
      '<g filter="url(#s)">' +
      '<rect x="16" y="42" width="68" height="50" rx="3" fill="url(#b)" stroke="#1e2235" stroke-opacity=".08"/>' +
      '<rect x="16" y="45" width="68" height="5" fill="#000" opacity=".13"/>' +
      '<rect x="44" y="42" width="12" height="50" fill="url(#r)"/>' +
      '<rect x="10" y="30" width="80" height="15" rx="3" fill="url(#l)" stroke="#1e2235" stroke-opacity=".08"/>' +
      '<rect x="12" y="31" width="76" height="3" rx="1.5" fill="#fff" opacity=".3"/>' +
      '<rect x="44" y="30" width="12" height="15" fill="url(#r)"/>' +
      '<path d="M50 31C40 12 21 13 25 24c3 8 15 9 25 7z" fill="url(#r)"/>' +
      '<path d="M50 31C60 12 79 13 75 24c-3 8-15 9-25 7z" fill="url(#r)"/>' +
      `<path d="M49 30c-6-7-15-10-19-8M51 30c6-7 15-10 19-8" stroke="${ribbonDark}" stroke-width="1.6" fill="none" opacity=".7"/>` +
      `<path d="M47 33l-7 14 5-2 3 5zM53 33l7 14-5-2-3 5z" fill="${ribbonDark}"/>` +
      `<rect x="44.5" y="24" width="11" height="10" rx="3.5" fill="${ribbonDark}"/></g>`,
  );

const bauble = (light: string, mid: string, deep: string, edge: string) =>
  svg(
    `<defs><radialGradient id="g" cx=".36" cy=".34" r=".75"><stop offset="0" stop-color="${light}"/><stop offset=".35" stop-color="${mid}"/><stop offset=".8" stop-color="${deep}"/><stop offset="1" stop-color="${edge}"/></radialGradient>` +
      `<linearGradient id="c" x1="0" x2="1"><stop offset="0" stop-color="#d9d4c9"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#97917f"/></linearGradient>${shadow}</defs>` +
      '<g filter="url(#s)">' +
      '<circle cx="50" cy="15" r="6" fill="none" stroke="#b5ae9e" stroke-width="2.5"/>' +
      '<rect x="41" y="20" width="18" height="11" rx="2.5" fill="url(#c)"/>' +
      '<circle cx="50" cy="61" r="33" fill="url(#g)"/>' +
      '<path d="M18 57q32 15 64 0" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" fill="none"/>' +
      `<path d="M19 66q31 15 62 0" stroke="${edge}" stroke-opacity=".4" stroke-width="2" fill="none"/>` +
      '<ellipse cx="38" cy="46" rx="9" ry="5" transform="rotate(-35 38 46)" fill="#fff" opacity=".6"/></g>',
  );

const candyCane = svg(
  `<defs><pattern id="st" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="12" height="12" fill="#fbf8f1"/><rect width="5" height="12" fill="#d9303f"/></pattern>${shadow}</defs>` +
    '<g filter="url(#s)" fill="none" stroke-linecap="round">' +
    '<path d="M60 90V36a15 15 0 0 0-30 0v4" stroke="#1e2235" stroke-opacity=".18" stroke-width="15"/>' +
    '<path d="M60 90V36a15 15 0 0 0-30 0v4" stroke="url(#st)" stroke-width="13"/>' +
    '<path d="M56 88V36a11 11 0 0 0-14-10" stroke="#fff" stroke-opacity=".55" stroke-width="2.5"/></g>',
);

const leaf = "M0 0Q8-10 14-6Q18-14 26-8Q32-15 40-6Q46-4 50 0Q46 4 40 6Q32 15 26 8Q18 14 14 6Q8 10 0 0Z";
const berry = (x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="7.5" fill="url(#be)"/><circle cx="${x - 2.5}" cy="${y - 2.5}" r="2" fill="#fff" opacity=".7"/>`;
const holly = svg(
  '<defs><linearGradient id="lf" x1="0" x2="1"><stop offset="0" stop-color="#1d6b3a"/><stop offset="1" stop-color="#36a25a"/></linearGradient>' +
    `<radialGradient id="be" cx=".35" cy=".35"><stop offset="0" stop-color="#ff7a7a"/><stop offset=".6" stop-color="#c8172c"/><stop offset="1" stop-color="#7d0c18"/></radialGradient>${shadow}</defs>` +
    '<g filter="url(#s)">' +
    [-152, -28]
      .map(
        (angle) =>
          `<g transform="translate(50 58) rotate(${angle})"><path d="${leaf}" fill="url(#lf)"/><path d="M3 0H45" stroke="#0f4424" stroke-width="1.6"/></g>`,
      )
      .join("") +
    berry(43, 60) +
    berry(57, 60) +
    berry(50, 50) +
    "</g>",
);

// A five-point star cut into ten facets, alternately lit and shaded, so it looks bevelled.
const star = (() => {
  const points = Array.from({ length: 10 }, (_, k) => {
    const angle = -Math.PI / 2 + (k * Math.PI) / 5;
    const radius = k % 2 ? 18 : 44;
    return [50 + radius * Math.cos(angle), 54 + radius * Math.sin(angle)].map((n) => n.toFixed(1));
  });
  const facets = points
    .map((point, k) => {
      const next = points[(k + 1) % 10];
      const colour = k % 2 ? "#d49a12" : "#ffdf6e";
      return `<path d="M50 54L${point[0]} ${point[1]}L${next[0]} ${next[1]}Z" fill="${colour}" stroke="${colour}" stroke-width=".6"/>`;
    })
    .join("");
  return svg(`<defs>${shadow}</defs><g filter="url(#s)">${facets}</g>`);
})();

const furTrim = Array.from({ length: 9 }, (_, i) => 18 + i * 7)
  .map((x) => `<circle cx="${x}" cy="67" r="4.4"/><circle cx="${x}" cy="83" r="4.4"/>`)
  .join("");
const santaHat = svg(
  '<defs><linearGradient id="h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ec4a58"/><stop offset="1" stop-color="#9e1626"/></linearGradient>' +
    `<radialGradient id="f" cx=".4" cy=".35"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ddd8ce"/></radialGradient>${shadow}</defs>` +
    '<g filter="url(#s)">' +
    '<path d="M22 72C26 44 42 22 66 18c14-2 22 8 20 24-6-8-14-11-22-8-10 4-14 18-12 38z" fill="url(#h)"/>' +
    '<path d="M34 60C38 42 50 28 64 24" stroke="#fff" stroke-opacity=".25" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    `<g fill="url(#f)"><rect x="14" y="66" width="66" height="18" rx="9"/>${furTrim}<circle cx="84" cy="44" r="10.5"/></g></g>`,
);

export const GIFT_ART: ReadonlyArray<GiftArt> = [
  { id: "gift-red", svg: giftBox("#d9303f", "#a01c2a", "#ea4a5a", "#ffd560", "#c9971c"), motion: "tumble", weight: 3 },
  { id: "gift-navy", svg: giftBox("#2f3866", "#1a1e33", "#3d4778", "#ffd560", "#c9971c"), motion: "tumble", weight: 3 },
  { id: "gift-green", svg: giftBox("#23855a", "#145238", "#2f9a6b", "#e8404e", "#a81f2d"), motion: "tumble", weight: 2 },
  { id: "gift-white", svg: giftBox("#fbf8f1", "#e2dacb", "#ffffff", "#d9303f", "#a01c2a"), motion: "tumble", weight: 2 },
  { id: "bauble-gold", svg: bauble("#fff3c4", "#f3c845", "#b98516", "#8a5f0c"), motion: "swing", weight: 2 },
  { id: "bauble-red", svg: bauble("#ffd0d4", "#e2384a", "#a3192a", "#6e0f1b"), motion: "swing", weight: 1 },
  { id: "candy-cane", svg: candyCane, motion: "tumble", weight: 2 },
  { id: "holly", svg: holly, motion: "flutter", weight: 2 },
  { id: "star", svg: star, motion: "spin", weight: 1.5 },
  { id: "santa-hat", svg: santaHat, motion: "flutter", weight: 1.5 },
  SANTA,
];

const totalWeight = GIFT_ART.reduce((sum, art) => sum + art.weight, 0);

/** Picks a piece at random, the heavier weights more often. `rand` returns a number in [0, 1). */
export const pickArt = (rand: () => number): GiftArt => {
  let left = rand() * totalWeight;
  for (const art of GIFT_ART) {
    left -= art.weight;
    if (left < 0) return art;
  }
  return GIFT_ART[GIFT_ART.length - 1];
};
