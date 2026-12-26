import { describe, expect, it } from "vitest";
import { displayCategoryName } from "./categoryNames";
import { loadCategoryPages } from "./categoryPages";

const load = (name: string, description: string, title: string) =>
  loadCategoryPages(async () => Response.json({ categories: [{
    id: "1", name, slug: "christmas-gift-packages", description,
    seoData: { tags: [{ type: "title", children: title }] },
  }] }));

describe("Wrapped with Love", () => {
  it("replaces the old name and text while Wix still says Christmas", async () => {
    const [category] = await load("Christmas Gifts", "Christmas gifts in Nairobi.", "Christmas Gifts in Nairobi");
    expect(category.name).toBe("Wrapped with Love");
    expect(JSON.stringify(category).replace("christmas-gift-packages", "")).not.toMatch(/christmas/i);
  });

  it("leaves the shop's own wording alone once Wix is renamed", async () => {
    const [category] = await load("Gifts from the Heart", "Our own text.", "Our own title");
    expect(category).toMatchObject({ name: "Gifts from the Heart", description: "Our own text.", seoTitle: "Our own title" });
  });

  it("touches no other category", () => {
    expect(displayCategoryName("birthday-gifts", "Christmas Gifts")).toBe("Christmas Gifts");
  });
});
