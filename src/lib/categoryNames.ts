// The shop renamed its Christmas gift page to "Wrapped with Love". Until the category is renamed in Wix, the store still sends the old
// name and text, so they are swapped here. Once Wix no longer says "Christmas", this does nothing and Wix's own wording shows.
export const GIFT_CATEGORY_SLUG = "christmas-gift-packages";
export const GIFT_CATEGORY_NAME = "Wrapped with Love";

export const isOldSeasonalText = (text: string): boolean => /christmas/i.test(text);

export const displayCategoryName = (slug: string, name: string): string =>
  slug === GIFT_CATEGORY_SLUG && isOldSeasonalText(name) ? GIFT_CATEGORY_NAME : name;

export const GIFT_CATEGORY_TEXT = {
  seoTitle: "Wrapped with Love Gifts in Nairobi | Watch Fusion Kenya",
  seoDescription: "Watches and gift packages wrapped with love, with custom engraving and same-day delivery in Nairobi. Free delivery from Ksh 10,000.",
  description:
    "Gifts wrapped with love: watch gift sets, jewellery, organisers and gift boxes.\n\nGive a TOMI men's watch gift set or the Poedagar His and Hers couple set, or build a gift from necklaces, bracelets, watch and jewellery organisers and our gift boxes. Greeting cards are here too. Some gifts can be engraved. We deliver in Nairobi the same day, and orders from KES 10,000 deliver free.",
};
