// The only values that may be written into the server file. Every one of them is public.
const PUBLIC = /^(NEXT_PUBLIC_\w+|SITE_ENV|FEATURED_PRODUCTS_CATEGORY_ID)$/;

// `baked` is what OpenNext wrote: one set of values for each mode. Only the names are read and reported.
export function assertOnlyPublicValues(baked) {
  const names = Object.values(baked).flatMap((values) => Object.keys(values ?? {}));
  const unexpected = [...new Set(names)].filter((name) => !PUBLIC.test(name));
  if (unexpected.length) {
    throw new Error(
      `The build would write these into the server file: ${unexpected.join(", ")}. ` +
        "Move the .env files that hold them out of this folder and build again."
    );
  }
}
