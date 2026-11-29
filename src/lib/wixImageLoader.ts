// Picture loader for next/image. Pictures from the shop's Wix Media Manager are resized by Wix itself, not by the host's
// picture service, which stops serving new pictures with "402 Payment required" once the plan's monthly allowance is used.
// URL format: https://dev.wix.com/docs/api-reference/assets/media/media-manager/url-image-transformation
//   {media url}/v1/fit/w_{width},h_{height}/file.{ext}   width and height 1 to 5000, never scaled up, ratio kept.

const WIX_HOST = "static.wixstatic.com";
const MAX_SIDE = 5000;

// Which format Wix sends back. Photographs and graphics both go out as webp, which keeps the file small and can carry
// transparency; a gif stays a gif so it keeps moving.
const outputFormat = (name: string): string => (/\.gif$/i.test(name) ? "gif" : "webp");

export default function wixImageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  // A picture in /public: the files are served as they are, the width only keeps the loader honest.
  if (src.startsWith("/")) return `${src}?w=${width}`;

  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return src;
  }

  // Another host's picture, or a Wix address that is already sized (it has /v1/ in it): leave it as it is.
  if (url.hostname !== WIX_HOST || !url.pathname.startsWith("/media/") || url.pathname.includes("/v1/")) return src;

  const name = url.pathname.slice("/media/".length);
  const w = Math.min(Math.max(Math.round(width), 1), MAX_SIDE);
  // Wix wants a height too. Twice the width keeps the whole picture for anything up to 1:2, and Wix keeps the ratio.
  const h = Math.min(w * 2, MAX_SIDE);
  return `${url.origin}${url.pathname}/v1/fit/w_${w},h_${h}/file.${outputFormat(name)}`;
}
