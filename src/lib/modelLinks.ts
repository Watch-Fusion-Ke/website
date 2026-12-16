export type ModelLink = { model: string; href: string };
export type ModelText = { text: string; href?: string };

// Exact model names in the shop-approved category descriptions, matched to the visible catalogue.
const NAVIFORCE: ModelLink[] = [
  { model: "NF9214", href: "/naviforce-9214-available-in-blue-and-black-face" },
  { model: "NF8032", href: "/naviforce-nf8032" },
  { model: "NF9229", href: "/naviforce-nf9229-mens-leather-strap-date-watch" },
  { model: "NF9068", href: "/naviforce-nf9068-mens-mesh-strap-watch" },
];
const CASIO: ModelLink[] = [
  { model: "MTP-V006L-1B", href: "/casio-mtp-v006l-1b-black-dial-leather-strap-mens-watch" },
  { model: "LTP-V006L-4B", href: "/casio-ltp-v006l-4b-pink-dial-pink-leather-ladies-day-date-watch" },
];

export const modelLinksForCategory = (slug?: string): ModelLink[] =>
  slug === "naviforce-watches-kenya" ? NAVIFORCE : ["casio-watches-kenya", "casio-men", "casio-women"].includes(slug ?? "") ? CASIO : [];

// Keep the approved words intact; only complete model references become links.
export function splitModelLinks(text: string, links: ModelLink[]): ModelText[] {
  if (!links.length) return [{ text }];
  const models = links.map(({ model }) => model.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).sort((a, b) => b.length - a.length);
  const expression = new RegExp(`\\b(?:${models.join("|")})\\b`, "gi");
  const result: ModelText[] = [];
  let end = 0;
  for (const match of Array.from(text.matchAll(expression))) {
    const start = match.index!;
    if (start > end) result.push({ text: text.slice(end, start) });
    result.push({ text: match[0], href: links.find(({ model }) => model.toLowerCase() === match[0].toLowerCase())!.href });
    end = start + match[0].length;
  }
  if (end < text.length) result.push({ text: text.slice(end) });
  return result;
}
