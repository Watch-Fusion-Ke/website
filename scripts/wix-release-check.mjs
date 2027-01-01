// Stops a release that is not exactly what is on main: a release also saves the folder's files on Wix.
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

// `changes` is the output of `git status --porcelain`; `head` and `main` are commit ids.
export function releaseProblem({ changes, head, main }) {
  if (changes) return "This folder has changed or extra files. Release from a clean copy.";
  if (!main) return "Could not read main from GitHub.";
  if (head !== main) return "This is not the newest main. Pull main, then release.";
  return null;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
  const problem = releaseProblem({
    changes: git("status", "--porcelain"),
    head: git("rev-parse", "HEAD"),
    main: git("ls-remote", "origin", "refs/heads/main").split(/\s/)[0],
  });
  if (problem) {
    console.error(problem);
    process.exit(1);
  }
}
