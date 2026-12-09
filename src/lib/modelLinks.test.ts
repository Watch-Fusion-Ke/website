import { describe, expect, it } from "vitest";
import { modelLinksForCategory, splitModelLinks } from "@/lib/modelLinks";

describe("model references in approved category copy", () => {
  it("links whole references and preserves the original text and case", () => {
    const text = "Try NF8032 or nf9214; NF80320 stays text.";
    const pieces = splitModelLinks(text, modelLinksForCategory("naviforce-watches-kenya"));
    expect(pieces.map((part) => part.text).join("")).toBe(text);
    expect(pieces.filter((part) => part.href)).toEqual([
      { text: "NF8032", href: "/naviforce-nf8032" },
      { text: "nf9214", href: "/naviforce-9214-available-in-blue-and-black-face" },
    ]);
  });

  it("links exact Casio model references, leaving ambiguous model families alone", () => {
    const pieces = splitModelLinks("MTP-V006L-1B, MTP-1370L, LTP-V006L-4B", modelLinksForCategory("casio-watches-kenya"));
    expect(pieces.filter((part) => part.href).map((part) => part.text)).toEqual(["MTP-V006L-1B", "LTP-V006L-4B"]);
    expect(modelLinksForCategory("casio-men")).toEqual(modelLinksForCategory("casio-women"));
  });

  it("does not add links to other categories or pages", () => {
    expect(modelLinksForCategory("olevs-watches-kenya")).toEqual([]);
    expect(splitModelLinks("NF8032", modelLinksForCategory())).toEqual([{ text: "NF8032" }]);
  });

  it("treats model punctuation literally and keeps markup as text", () => {
    expect(splitModelLinks("<b>A.1</b> Ax1", [{ model: "A.1", href: "/example" }])).toEqual([
      { text: "<b>" }, { text: "A.1", href: "/example" }, { text: "</b> Ax1" },
    ]);
  });
});
