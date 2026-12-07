import Script from "next/script";

// The shop's Tag Manager container. A container ID is public: it ships in the page for every visitor.
export const GTM_ID = "GTM-WKVRTH9Q";

// Only the live site reports to Tag Manager, so preview and local visits never land in the shop's figures.
export function gtmEnabled(vercelEnv: string | undefined = process.env.VERCEL_ENV): boolean {
  return vercelEnv === "production";
}

// Google's standard container snippet: it starts the data layer, records when the page began, then loads gtm.js.
export const GTM_SNIPPET = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`;

// Goes first inside <body>. The script waits until the page is interactive, so it never holds up the first paint on a slow phone.
export default function GoogleTagManager({ enabled = gtmEnabled() }: { enabled?: boolean }) {
  if (!enabled) return null;
  return (
    <>
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
        />
      </noscript>
      <Script id="google-tag-manager" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: GTM_SNIPPET }} />
    </>
  );
}
