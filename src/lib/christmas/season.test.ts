import { describe, expect, it } from "vitest";
import { isChristmasSeason } from "@/lib/christmas/season";

describe("isChristmasSeason", () => {
  it("is on from 1 December through 6 January", () => {
    expect(isChristmasSeason(new Date(2026, 11, 1, 0, 0))).toBe(true);
    expect(isChristmasSeason(new Date(2026, 11, 25, 12, 0))).toBe(true);
    expect(isChristmasSeason(new Date(2027, 0, 6, 23, 59))).toBe(true);
  });

  it("is off the rest of the year", () => {
    expect(isChristmasSeason(new Date(2026, 10, 30, 23, 59))).toBe(false);
    expect(isChristmasSeason(new Date(2027, 0, 7, 0, 0))).toBe(false);
    expect(isChristmasSeason(new Date(2027, 6, 15))).toBe(false);
  });
});
