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
import { assertOnlyPublicValues } from "./wix-guard.mjs";

// Without SITE_ENV the shop would run with Tag Manager off and show shoppers the cause of errors.
if (!["preview", "production"].includes(process.env.SITE_ENV)) {
  rmSync("dist-wix", { recursive: true, force: true });
  throw new Error("Use npm run build:wix:preview or npm run build:wix:live.");
}

// OpenNext writes what it finds in .env files into the server file. Nothing private may leave this machine that way,
// and an earlier build must not be left behind to be released by mistake.
try {
  assertOnlyPublicValues(await import(new URL("../.open-next/cloudflare/next-env.mjs", import.meta.url)));
} catch (error) {
  rmSync("dist-wix", { recursive: true, force: true });
  throw error;
}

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
const exportBlock = /^export \{$/m;
if (!exported.test(entry) || !exportBlock.test(entry)) {
  throw new Error("The server bundle no longer exports worker_default.");
}
const wrapped = entry.replace(exported, "wix_default as default").replace(
  exportBlock,
  `var wix_context = {
  waitUntil(promise) {
    Promise.resolve(promise).catch((error) => console.error(error));
  },
  passThroughOnException() {},
};
var wix_default = {
  fetch(request, env, ctx) {
    // Wix hands over "http://" addresses for pages served on "https://". The site
    // compares a request's address with the browser's origin, so it is put right.
    const url = new URL(request.url);
    let seen = request;
    if (url.protocol === "http:" && url.hostname !== "localhost") {
      url.protocol = "https:";
      seen = new Request(url, request);
      seen.headers.set("x-forwarded-proto", "https");
    }
    return worker_default.fetch(seen, env ?? {}, ctx ?? wix_context);
  },
};
export {`,
);

const chunkPath = /static\/chunks\/app\/[^"'`\s\\]*/g;
const routeFolder = /(?:\[|%5B)(?:\.\.\.)?(\w+)(?:\]|%5D)/gi;
const withoutBrackets = (text) =>
  text.replace(chunkPath, (path) => path.replace(routeFolder, "_$1_"));

// Wix runs the server on Node, whose Request refuses a body without "duplex".
// The Workers runtime the build targets does not ask for it, so every POST
// failed. This goes ahead of the bundle's own code, which extends Request.
const requestShim = `
const NativeRequest = globalThis.Request;
globalThis.Request = class Request extends NativeRequest {
  static [Symbol.hasInstance](value) {
    return this === globalThis.Request
      ? value instanceof NativeRequest
      : Function.prototype[Symbol.hasInstance].call(this, value);
  }
  constructor(input, init) {
    super(
      input,
      init?.body != null && !(init instanceof NativeRequest) && !init.duplex
        ? { ...init, duplex: "half" }
        : init,
    );
  }
};
`;

// A Wix site moved over from the Wix editor gives its server no WIX_CLIENT_SECRET, which the
// delivery fee and the contact form need, and the key cannot be added to its settings. So it can
// be given at build time. It goes into the server file only, which visitors cannot download.
const serverSecret = process.env.WIX_CLIENT_SECRET;
const secretShim = serverSecret
  ? `process.env.WIX_CLIENT_SECRET ||= ${JSON.stringify(serverSecret)};\n`
  : "";
if (!serverSecret) console.warn("WIX_CLIENT_SECRET is not set: no delivery fee or contact form.");

writeFileSync(`${server}/entry.mjs`, secretShim + requestShim + withoutBrackets(wrapped));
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

// The server key must never reach a file that visitors download.
if (serverSecret) {
  const leaked = readdirSync("dist-wix/client", { recursive: true, withFileTypes: true }).some(
    (file) => file.isFile() && readFileSync(join(file.parentPath, file.name)).includes(serverSecret),
  );
  if (leaked) {
    rmSync("dist-wix", { recursive: true, force: true });
    throw new Error("WIX_CLIENT_SECRET ended up in a file visitors can download. The build was removed.");
  }
}
