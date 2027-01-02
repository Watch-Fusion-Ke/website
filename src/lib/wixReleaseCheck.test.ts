import { describe, expect, it } from "vitest";
import { copiedButUntracked, releaseProblem } from "../../scripts/wix-release-check.mjs";

describe("the check before a release", () => {
  const ready = { changes: "", head: "abc", main: "abc" };

  it("lets the newest main through", () => {
    expect(releaseProblem(ready)).toBeNull();
  });

  it("refuses a folder with changed or extra files, which Wix would keep a copy of", () => {
    expect(releaseProblem({ ...ready, changes: "?? notes.md" })).toMatch(/clean copy/);
  });

  it("counts files Wix would copy even when git is told to hide them, but not hidden ones", () => {
    expect(copiedButUntracked(["notes/private.md", ".claude/a.json", "docs/.draft", ""])).toEqual(["notes/private.md"]);
  });

  it("refuses any commit that is not the newest main", () => {
    expect(releaseProblem({ ...ready, head: "old" })).toMatch(/newest main/);
  });

  it("refuses when main cannot be read", () => {
    expect(releaseProblem({ ...ready, main: "" })).toMatch(/Could not read main/);
  });
});
