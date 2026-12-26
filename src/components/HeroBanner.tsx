import Image from "next/image";
import Link from "next/link";
import { isNewYearBannerActive } from "@/lib/newYear";

const frame = "relative h-56 overflow-hidden bg-[#1E2235] sm:h-64 md:h-72 md:rounded-3xl xl:h-[22rem]";
const button =
  "inline-flex min-h-11 items-center rounded-full bg-brand-gold px-6 text-sm font-bold text-black transition hover:bg-brand-gold-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 motion-reduce:transform-none motion-reduce:transition-none";

// On a phone the New Year banner is kept short, so the first products show on the same screen: the greeting on the left, a small year on the right.
// Each New Year navy is the colour of its own picture's sky, so the picture has no visible edge.
// The navy is written as a value: the dark theme restyles bg-brand-navy into a gold button, which a banner is not.
// The single banner of the home page. It is drawn on the server, so it costs a shopper no script. The New Year greeting shows up to the
// end of 15 January 2027 (Nairobi time), and the shop's usual banner takes its place by itself after that.
const HeroBanner = ({ now = Date.now() }: { now?: number }) => (
  <div className="md:px-8 lg:px-16 xl:px-32 2xl:px-64">
    {isNewYearBannerActive(now) ? (
      <div className="relative mx-3 h-44 overflow-hidden rounded-3xl bg-[#0E1127] sm:h-52 md:mx-0 md:h-60 lg:h-72 lg:bg-[#101429] xl:h-[22rem]">
        {/* One picture for each shape of screen, already sized and compressed: a browser downloads only the one it shows. */}
        <picture>
          <source media="(min-width: 1024px)" srcSet="/images/new-year/banner-wide.webp" width={1536} height={512} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/new-year/banner-narrow.webp" alt="" width={636} height={528} className="absolute inset-y-0 right-0 h-full w-[58%] object-contain object-right lg:inset-0 lg:w-full lg:object-cover" />
        </picture>
        <div className="absolute inset-y-0 left-0 flex w-1/2 flex-col items-start justify-center gap-3 pl-4 md:pl-10 lg:w-auto lg:gap-4 lg:pl-16">
          {/* The year is painted in the picture, so the heading only says it to screen readers and search engines. */}
          <h1 className="font-display text-[1.2rem] font-bold leading-[1.15] text-white [text-wrap:balance] sm:text-2xl md:text-3xl lg:max-w-[16ch] xl:text-[2.5rem]">
            Wishing our clients a happy and prosperous <span className="sr-only">2027</span>
          </h1>
          <Link href="/shop" className={button}>Shop now</Link>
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
