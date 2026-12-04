'use client'
import Link from "next/link";
import Image, { getImageProps } from "next/image";
import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { isTypingOrControl } from "@/lib/keyboard";
import { isXmasCorporateActive, onXmasCorporateEnd, XMAS_CORPORATE_MOBILE_COPY, XMAS_CORPORATE_SHOP } from "@/lib/promos/xmasCorporate";
import styles from "./SliderClient.module.css";

export type SlideData = {
    id: string;
    title: string;
    subtitle?: string;
    description: string;
    categoryTag: string;
    buttonText: string;
    url: string;
    img: string;
    bg: string;
    corporate?: boolean;
    mobileImg?: string;
    alt?: string;
};

const SliderClient = ({ slides: initialSlides }: { slides: SlideData[] }) => {
    const [corporateActive, setCorporateActive] = useState(true);
    const slides = useMemo(() => initialSlides.filter((slide) => !slide.corporate || corporateActive), [initialSlides, corporateActive]);
    const [current, setCurrent] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);

    useEffect(() => {
        setCorporateActive(isXmasCorporateActive());
        return onXmasCorporateEnd(() => {
            setCorporateActive(false);
            setCurrent(0);
        });
    }, []);

    // Touch swipe state
    const touchStartX = useRef<number | null>(null);
    const touchEndX = useRef<number | null>(null);

    const nextSlide = useCallback(() => {
        setCurrent((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, [slides.length]);

    const prevSlide = useCallback(() => {
        setCurrent((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
    }, [slides.length]);

    // Auto-play
    useEffect(() => {
        if (!isAutoPlaying) return;
        const interval = setInterval(nextSlide, 5000);
        return () => clearInterval(interval);
    }, [isAutoPlaying, nextSlide]);

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (isTypingOrControl(e.target)) return;
            if (e.key === 'ArrowLeft') prevSlide();
            if (e.key === 'ArrowRight') nextSlide();
            if (e.key === ' ') { e.preventDefault(); setIsAutoPlaying(p => !p); }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [nextSlide, prevSlide]);

    // Touch handlers for swipe
    const handleTouchStart = (e: React.TouchEvent) => {
        touchStartX.current = e.touches[0].clientX;
        setIsAutoPlaying(false);
    };
    const handleTouchMove = (e: React.TouchEvent) => {
        touchEndX.current = e.touches[0].clientX;
    };
    const handleTouchEnd = () => {
        if (touchStartX.current !== null && touchEndX.current !== null) {
            const diff = touchStartX.current - touchEndX.current;
            if (Math.abs(diff) > 50) {
                diff > 0 ? nextSlide() : prevSlide();
            }
        }
        touchStartX.current = null;
        touchEndX.current = null;
        setIsAutoPlaying(true);
    };

    if (!slides.length) return null;

    return (
        <div className="md:px-8 lg:px-16 xl:px-32 2xl:px-64">
            <div
                className={`overflow-hidden relative md:rounded-lg ${slides[current]?.corporate ? styles.corporateViewport : "h-56 sm:h-64 md:h-72 xl:h-[22rem]"}`}
                onMouseEnter={() => setIsAutoPlaying(false)}
                onMouseLeave={() => setIsAutoPlaying(true)}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            >
                <div
                    className="flex transition-transform ease-in-out duration-700"
                    style={{ transform: `translateX(-${current * 100}%)` }}
                >
                    {slides.map((slide, index) => (
                        <div
                            key={slide.id}
                            aria-hidden={current !== index}
                            className={`relative bg-gradient-to-br ${slide.bg} w-full flex-shrink-0 ${slide.corporate ? styles.corporateSlide : "h-56 sm:h-64 md:h-72 xl:h-[22rem]"}`}
                            style={{ minWidth: "100%" }}
                        >
                            {slide.mobileImg ? (
                                <>
                                    {index === 0 && (
                                        <>
                                            <link rel="preload" as="image" href={slide.img} media="(min-width: 768px)" />
                                            <link rel="preload" as="image" imageSrcSet={getImageProps({ src: slide.mobileImg, alt: slide.alt || slide.title, fill: true, sizes: "100vw" }).props.srcSet} imageSizes="100vw" media="(max-width: 767px)" />
                                        </>
                                    )}
                                    <picture>
                                        <source media="(min-width: 768px)" srcSet={slide.img} />
                                        <Image src={slide.mobileImg} alt={slide.alt || slide.title} fill sizes="100vw" className="object-cover" loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : undefined} />
                                    </picture>
                                </>
                            ) : (
                                <Image
                                    src={slide.img}
                                    alt={slide.alt || slide.title}
                                    fill
                                    sizes="(min-width: 1536px) 73vw, (min-width: 768px) 90vw, 100vw"
                                    className="object-cover"
                                    priority={index === 0}
                                />
                            )}
                            {!slide.corporate && <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-[#1E2235]/90 via-[#1E2235]/45 to-transparent" />}

                            <div className={slide.corporate ? styles.corporateContent : "absolute inset-0 flex flex-col items-start justify-end md:justify-center gap-3 px-4 pb-10 md:pb-0 md:pl-16 md:pr-20 text-left"}>
                                {/* The page has one main heading: the first slide's. The others look the same. */}
                                {index === 0 ? (
                                    <h1 className="max-w-xl text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-semibold text-white whitespace-pre-line leading-tight">
                                        {slide.title}
                                    </h1>
                                ) : (
                                    <p className="max-w-xl text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-semibold text-white whitespace-pre-line leading-tight">
                                        {slide.title}
                                    </p>
                                )}
                                {slide.subtitle && (
                                    <p className="hidden md:block text-base lg:text-lg font-bold text-brand-gold">
                                        {slide.subtitle}
                                    </p>
                                )}
                                {slide.corporate && (
                                    <p className={styles.corporateSubline}>
                                        <span className="hidden md:inline">{slide.description}</span>
                                        <span className="md:hidden">{XMAS_CORPORATE_MOBILE_COPY}</span>
                                    </p>
                                )}
                                <div className={slide.corporate ? styles.corporateActions : "contents"}>
                                    <Link
                                        href={slide.url || "/"}
                                        tabIndex={current === index ? 0 : -1}
                                        {...(slide.corporate ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                                        className="inline-block rounded-lg bg-brand-gold text-black font-bold py-2.5 px-6 text-sm hover:bg-brand-gold-dark active:scale-95 transition-all duration-200"
                                    >
                                        {slide.buttonText || "SHOP NOW"}
                                    </Link>
                                    {slide.corporate && (
                                        <Link href={XMAS_CORPORATE_SHOP} tabIndex={current === index ? 0 : -1} className={styles.corporateSecondary}>
                                            Shop Christmas gifts
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Prev / Next arrows — hidden on mobile */}
                <button
                    onClick={prevSlide}
                    className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 hover:bg-brand-gold hover:text-black backdrop-blur-sm rounded-full items-center justify-center text-white transition-colors z-10"
                    aria-label="Previous slide"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="15 18 9 12 15 6" />
                    </svg>
                </button>
                <button
                    onClick={nextSlide}
                    className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 hover:bg-brand-gold hover:text-black backdrop-blur-sm rounded-full items-center justify-center text-white transition-colors z-10"
                    aria-label="Next slide"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="9 18 15 12 9 6" />
                    </svg>
                </button>

                {/* Dot indicators */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                    {slides.map((slide, index) => (
                        <button
                            key={slide.id}
                            onClick={() => { setCurrent(index); setIsAutoPlaying(false); }}
                            aria-label={`Go to slide ${index + 1}`}
                            className={`rounded-full transition-all duration-300 ${
                                current === index
                                    ? "w-6 h-2.5 bg-brand-gold"
                                    : "w-2.5 h-2.5 bg-white/40 hover:bg-brand-gold/70"
                            }`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SliderClient;
