import { wixClientServer } from "@/lib/wixClientServer";
import SliderClient, { SlideData } from "./SliderClient";
import { media as wixMedia } from "@wix/sdk";
import { isXmasCorporateActive, XMAS_CORPORATE_WHATSAPP } from "@/lib/promos/xmasCorporate";

// Fallback slides used when no CMS promotions exist. Two slides, as the shop owner asked.
export const fallbackSlides: SlideData[] = [
    {
        id: 'hero',
        title: 'WEAR THE MOMENT\nOWN THE LEGACY',
        description: 'Premium timepieces crafted for those who value precision, style, and the art of timekeeping.',
        categoryTag: 'Premium Collection',
        buttonText: 'Explore Collection',
        img: '/products/megir2.jpg',
        url: '/shop',
        bg: 'from-zinc-900 via-black to-zinc-900',
    },
    {
        id: 'elegance',
        title: 'TIMELESS\nELEGANCE',
        subtitle: 'REDEFINE YOUR STYLE',
        description: 'From boardroom to weekend — discover watches that complement every moment of your journey.',
        categoryTag: 'Gents & Ladies',
        buttonText: 'Shop Now',
        img: '/products/megirb.jpg',
        url: '/shop',
        bg: 'from-[#3a2d08] via-[#1c1604] to-black',
    }
];

export const christmasSlide: SlideData = {
    id: "christmas",
    title: "Gifts They'll Wear\nEvery Day",
    subtitle: "SAME-DAY DELIVERY · CUSTOM ENGRAVING",
    expiresWithChristmas: true,
    description: "Watches and gift packages for Christmas, with custom engraving available.",
    categoryTag: "",
    buttonText: "Shop Christmas gifts",
    img: "/images/christmas/slide-xmas-desktop.webp",
    mobileImg: "/images/christmas/slide-xmas-mobile.webp",
    alt: "Men's watch in an open green gift box beside a wrapped present in a living room decorated for Christmas",
    url: "/shop/christmas-gift-packages",
    bg: "from-zinc-900 via-black to-zinc-900",
};

export const corporateSlide: SlideData = {
    id: "xmas-corporate-2026",
    corporate: true,
    expiresWithChristmas: true,
    title: "Christmas Gifts\nfor Your Team",
    subtitle: "CORPORATE & BULK ORDERS",
    description: "We offer an official invoice and an eTIMS-compliant receipt for corporate and bulk orders.",
    categoryTag: "",
    buttonText: "Order on WhatsApp",
    img: "/images/christmas/slide-corporate-desktop.webp",
    mobileImg: "/images/christmas/slide-corporate-mobile.webp",
    alt: "Men's watch in an open green gift box with a cream envelope, pine and a red bauble",
    url: XMAS_CORPORATE_WHATSAPP,
    bg: "",
};

export function promotionalSlides(slides: SlideData[], seasonal: boolean, now = Date.now()): SlideData[] {
    const active = isXmasCorporateActive(now);
    const existing = slides.filter((slide) => slide.url !== christmasSlide.url && (!slide.expiresWithChristmas || active));
    const seasonalSlides = seasonal && active ? [christmasSlide, ...existing] : existing;
    return active ? [corporateSlide, ...seasonalSlides] : seasonalSlides;
}

const Slider = async ({ seasonal = false }: { seasonal?: boolean } = {}) => {
    let slides: SlideData[] = fallbackSlides;

    try {
        const wixClient = await wixClientServer();

        // Query the "Promotions" CMS collection for active promotions
        const { items: promotions } = await wixClient.items
            .query("Promotions")
            .ascending("order")
            .find();

        if (promotions && promotions.length > 0) {
            const cmsSlides: SlideData[] = promotions
                .filter((item) => item.data?.isActive !== false)
                .map((item) => {
                    const data = item.data!;
                    // Handle image: could be a Wix media URL or a string
                    let imgUrl = data.image || "/products/megir2.jpg";
                    if (typeof imgUrl === "string" && imgUrl.startsWith("wix:image://")) {
                        imgUrl = wixMedia.getScaledToFillImageUrl(imgUrl, 1200, 800, {});
                    } else if (typeof imgUrl === "object" && imgUrl?.src) {
                        // Handle Wix media object format
                        imgUrl = wixMedia.getScaledToFillImageUrl(imgUrl.src, 1200, 800, {});
                    }

                    return {
                        id: item._id || data.title || String(Math.random()),
                        title: data.title || "WATCH FUSION",
                        subtitle: data.subtitle || undefined,
                        description: data.description || "",
                        categoryTag: data.categoryTag || "",
                        buttonText: data.buttonText || "Shop Now",
                        img: imgUrl,
                        url: data.url || "/shop",
                        bg: data.bgGradient || "from-zinc-900 via-black to-zinc-900",
                    };
                });

            if (cmsSlides.length > 0) {
                slides = cmsSlides;
            }
        }
    } catch (err) {
        // If CMS query fails (e.g. collection doesn't exist yet), use fallback slides
        console.warn("Banner: using the built-in slides, as the Promotions collection could not be read:", err instanceof Error ? err.message : "unknown error");
    }

    const orderedSlides = promotionalSlides(slides, seasonal);
    return <SliderClient slides={orderedSlides} />;
};

export default Slider;