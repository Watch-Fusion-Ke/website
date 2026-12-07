import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ReturnPolicyPage, { metadata } from "@/app/return-policy/page";

// The product data tells Google these same terms (RETURN_POLICY in src/lib/seo.ts), so the two must not drift apart.
const html = renderToStaticMarkup(<ReturnPolicyPage />).replace(/\s+/g, " ");

describe("returns page", () => {
  it("covers watches and gifts within 48 hours, as an exchange with no refund", () => {
    expect(html).toContain("48 hours");
    expect(html).toContain("Watches and gifts");
    expect(html).toContain("We do not offer refunds for these exchanges");
  });

  it("says a gift must be untouched and come back in its wrapping box with everything in it", () => {
    expect(html).toContain("Gifts, as long as nothing has been tampered with");
    expect(html).toContain("in its wrapping box, with everything that came in it");
  });

  it("rules out engraved or personalised items and real flowers", () => {
    expect(html).toContain("Engraved items and real flowers cannot be exchanged");
    expect(html).toContain("Flower boxes and gifts with real roses cannot be exchanged either");
    expect(html).toContain("engraved or personalised for you cannot be exchanged");
  });

  it("no longer limits the policy to watches", () => {
    expect(html).not.toContain("Watches only");
    expect(String(metadata.description)).toContain("watch or gift");
  });

  it("says nothing can be exchanged after 48 hours, only a warranty applies", () => {
    expect(html).toContain("After 48 hours we cannot exchange the item; only its warranty applies, if it has one");
  });

  it("puts return delivery on the shopper, in store or by delivery", () => {
    expect(html).toContain("bring the item to our shop or arrange delivery back to us");
    expect(html).toContain("you pay the cost of sending the item back");
  });
});
