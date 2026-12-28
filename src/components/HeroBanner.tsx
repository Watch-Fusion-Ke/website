import Image from "next/image";
import Link from "next/link";
import { isNewYearBannerActive } from "@/lib/newYear";

const frame = "relative h-56 overflow-hidden bg-[#1E2235] sm:h-64 md:h-72 md:rounded-3xl xl:h-[22rem]";
const pill =
  "inline-flex items-center rounded-full bg-brand-gold font-bold text-black transition hover:bg-brand-gold-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 motion-reduce:transform-none motion-reduce:transition-none";
const button = `${pill} min-h-11 px-6 text-sm`;
// On a phone the New Year banner holds as little as possible: a text link stands for the button, and a tap anywhere on the banner follows it.
const bannerButton =
  "mb-2.5 mt-auto text-[13px] font-semibold text-brand-gold underline underline-offset-4 after:absolute after:inset-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:my-0 sm:inline-flex sm:min-h-9 sm:items-center sm:rounded-full sm:bg-brand-gold sm:px-4 sm:text-xs sm:font-bold sm:text-black sm:no-underline sm:transition sm:after:hidden sm:hover:bg-brand-gold-dark sm:active:scale-95 motion-reduce:transform-none motion-reduce:transition-none lg:min-h-11 lg:px-6 lg:text-sm";

// The New Year banner is kept short on a phone, so the first products show on the same screen: everything is centred, with the year under
// the words. From a tablet up, the words are on the left and the year on the right.
// Each New Year navy is the colour of its own picture's sky, so the picture has no visible edge.
// The navy is written as a value: the dark theme restyles bg-brand-navy into a gold button, which a banner is not.
// The single banner of the home page. It is drawn on the server, so it costs a shopper no script. The New Year greeting shows up to the
// end of 15 January 2027 (Nairobi time), and the shop's usual banner takes its place by itself after that.
const HeroBanner = ({ now = Date.now() }: { now?: number }) => (
  <div className="md:px-8 lg:px-16 xl:px-32 2xl:px-64">
    {isNewYearBannerActive(now) ? (
      <div className="relative mx-3 h-44 overflow-hidden rounded-3xl bg-[#0E1127] sm:h-52 md:mx-0 md:h-60 lg:h-72 lg:bg-[#101429] xl:h-[22rem]">
        {/* One picture for each shape of screen, already sized and compressed: a browser downloads only the one it shows.
            The phone picture keeps its own size, centred, so the year never grows into the words on a wider phone. */}
        <picture>
          <source media="(min-width: 1024px)" srcSet="/images/new-year/banner-wide.webp" width={1536} height={512} />
          <source media="(min-width: 640px)" srcSet="/images/new-year/banner-narrow.webp" width={636} height={528} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/new-year/banner-phone.webp" alt="" width={744} height={352} className="absolute left-1/2 top-0 h-full w-[372px] max-w-none -translate-x-1/2 object-cover sm:left-auto sm:right-0 sm:w-[58%] sm:translate-x-0 sm:object-contain sm:object-right lg:left-0 lg:w-full lg:object-cover" />
        </picture>
        <div className="absolute inset-0 flex flex-col items-center px-4 pt-4 text-center sm:bottom-2 sm:right-auto sm:top-10 sm:w-[54%] sm:items-start sm:justify-center sm:gap-2.5 sm:pr-0 sm:pt-0 sm:text-left md:w-[60%] md:pl-10 lg:bottom-0 lg:top-0 lg:w-1/2 lg:gap-5 lg:pl-16">
          {/* The year is painted in the picture, so the heading only says it to screen readers and search engines. */}
          <h1 className="font-display text-[1.55rem] font-bold leading-[1.15] text-white sm:text-xl md:text-2xl lg:text-[length:clamp(1.25rem,2.2vw,2.4rem)] lg:leading-[1.3]">
            <span className="mb-1 block font-sans text-[11.5px] font-normal leading-4 text-white/75 sm:mb-0 sm:font-display sm:text-[1em] sm:font-bold sm:leading-[inherit] sm:text-white sm:[text-wrap:balance]">
              Thank you for shopping with us.
            </span>{" "}
            <span className="block [text-wrap:balance]">
              <span className="sr-only sm:not-sr-only">We wish you a </span>
              <span className="inline-block first-letter:uppercase sm:inline">happy and prosperous</span> <span className="sr-only">2027</span>
            </span>
          </h1>
          <Link href="/shop" className={bannerButton}>Shop now</Link>
        </div>
      </div>
    ) : (
      <div className={frame}>
        <Image src="/products/megir2.jpg" alt="" fill sizes="(min-width: 768px) 90vw, 100vw" priority className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E2235]/90 via-[#1E2235]/45 to-transparent md:bg-gradient-to-r" />
        <div className="absolute inset-0 flex flex-col items-start justify-end gap-3 px-4 pb-6 md:justify-center md:pb-0 md:pl-16">
          <h1 className="max-w-xl whitespace-pre-line text-2xl font-semibold leading-tight text-white sm:text-3xl lg:text-4xl xl:text-5xl">
            {"WEAR THE MOMENT\nOWN THE LEGACY"}
          </h1>
          <Link href="/shop" className={button}>Explore Collection</Link>
        </div>
      </div>
    )}
  </div>
);

export default HeroBanner;
