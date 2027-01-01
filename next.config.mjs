/** @type {import('next').NextConfig} */
const nextConfig = {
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