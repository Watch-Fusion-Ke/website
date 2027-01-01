// Lays out the OpenNext build the way Wix hosting expects it: static files in
// dist-wix/client and one server file, dist-wix/server/entry.mjs.
//
// Wix runs the server file with a loader that cannot import "cloudflare:*"
// modules. OpenNext bundles Durable Object classes that import them, and the
// site does not use those classes, so each import becomes an empty base class.
//
// Wix hosting also cannot serve a static file whose folder name has square
// brackets (the route folders such as "[slug]"), so those folders are renamed
// to "_slug_" along with every reference to their files.
import { cpSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const server = "dist-wix/server";
const source = readFileSync(`${server}/worker.js`, "utf8");
const entry = source.replace(
  /^import \{ (\w+)(?: as (\w+))? \} from "cloudflare:workers";$/gm,
  (_, name, alias) => `const ${alias ?? name} = class {};`,
);

if (/from\s*"cloudflare:/.test(entry)) {
  throw new Error("The server bundle still imports a cloudflare: module.");
}

// Wix calls the handler without the execution context (and may leave out env),
// so both get a stand-in.
const exported = /worker_default as default/;
if (!exported.test(entry)) {
  throw new Error("The server bundle no longer exports worker_default.");
}
const wrapped = entry.replace(exported, "wix_default as default").replace(
  /^export \{$/m,
  `var wix_context = {
  waitUntil(promise) {
    Promise.resolve(promise).catch((error) => console.error(error));
  },
  passThroughOnException() {},
};
var wix_default = {
  fetch(request, env, ctx) {
    return worker_default.fetch(request, env ?? {}, ctx ?? wix_context);
  },
};
export {`,
);

const chunkPath = /static\/chunks\/app\/[^"'`\s\\]*/g;
const routeFolder = /(?:\[|%5B)(?:\.\.\.)?(\w+)(?:\]|%5D)/gi;
const withoutBrackets = (text) =>
  text.replace(chunkPath, (path) => path.replace(routeFolder, "_$1_"));

writeFileSync(`${server}/entry.mjs`, withoutBrackets(wrapped));
for (const file of ["worker.js", "worker.js.map", "README.md"]) {
  rmSync(`${server}/${file}`, { force: true });
}
rmSync("dist-wix/client", { recursive: true, force: true });
cpSync(".open-next/assets", "dist-wix/client", { recursive: true });

// Deepest entries first, so a folder is renamed after what is inside it.
const built = readdirSync("dist-wix/client", { recursive: true }).sort(
  (a, b) => b.length - a.length,
);
for (const file of built) {
  const path = join("dist-wix/client", file);
  if (/\.(js|json)$/.test(path)) {
    const text = readFileSync(path, "utf8");
    const renamed = withoutBrackets(text);
    if (renamed !== text) writeFileSync(path, renamed);
  }
  const name = file.slice(file.lastIndexOf("/") + 1);
  const safe = name.replace(routeFolder, "_$1_");
  if (safe !== name) renameSync(path, join(path, "..", safe));
}
