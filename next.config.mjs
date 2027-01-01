/** @type {import('next').NextConfig} */
const nextConfig = {
  // Written into the build, because Wix hosting does not pass these to the running site. scripts/wix-build.mjs sets them.
  // Both are public. Never add a secret here: it would end up in the files that are uploaded.
  env: {
    SITE_ENV: process.env.SITE_ENV ?? "",
    FEATURED_PRODUCTS_CATEGORY_ID: process.env.FEATURED_PRODUCTS_CATEGORY_ID ?? "",
  },

  // Search engines must not list a preview.
  async headers() {
    return process.env.SITE_ENV === "preview"
      ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }]
      : [];
  },

  images: {
    // Pictures are resized by Wix, not by the host's picture service, which answered "402 Payment required" for every new
    // picture once the plan's monthly allowance ran out. See src/lib/wixImageLoader.ts.
    loader: "custom",
    loaderFile: "./src/lib/wixImageLoader.ts",
    remotePatterns: [
      { protocol: "https", hostname: "images.pexels.com" },
      { protocol: "https", hostname: "static.wixstatic.com" },
      { protocol: "https", hostname: "people.pic1.co" },
      { protocol: "https", hostname: "app-uploads-cdn.fera.ai" },
    ],
  },

  // The old /list address goes to /shop for good, and the category or search in the address goes with it. /shop then sends
  // a ?cat= address on to the category's own page, /shop/<category>.
  async redirects() {
    return [{ source: "/list", destination: "/shop", permanent: true }];
  },

  // Wix hosting answers any "...sitemap.xml" address itself, so the same list is also served here for search engines.
  async rewrites() {
    return [{ source: "/site-urls.xml", destination: "/sitemap.xml" }];
  },

  // async redirects() {
  //   return [
  //     {
  //       source: '/_api/:path*',
  //       destination: 'https://store.watchfusionkenya.com/_api/:path*',
  //     },
  //     {
  //       source: '/__ecom/:path*',
  //       destination: 'https://store.watchfusionkenya.com/__ecom/:path*',
  //     },
  //   ];
  // },
};

export default nextConfig;