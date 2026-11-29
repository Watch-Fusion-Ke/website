"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "./ChristmasSnowfall.module.css";

gsap.registerPlugin(useGSAP);

const flakes = [
  { x: "4%", size: 14, duration: 15, delay: -8, drift: 18, shape: 0 },
  { x: "12%", size: 9, duration: 19, delay: -15, drift: -13, shape: 1 },
  { x: "21%", size: 18, duration: 17, delay: -5, drift: 22, shape: 2 },
  { x: "31%", size: 11, duration: 22, delay: -19, drift: -18, shape: 3 },
  { x: "40%", size: 8, duration: 16, delay: -11, drift: 14, shape: 4 },
  { x: "49%", size: 16, duration: 20, delay: -3, drift: -21, shape: 5 },
  { x: "58%", size: 10, duration: 18, delay: -14, drift: 17, shape: 6 },
  { x: "68%", size: 19, duration: 23, delay: -20, drift: -15, shape: 7 },
  { x: "77%", size: 8, duration: 16, delay: -7, drift: 19, shape: 1 },
  { x: "86%", size: 13, duration: 21, delay: -17, drift: -20, shape: 3 },
  { x: "95%", size: 10, duration: 18, delay: -10, drift: 13, shape: 5 },
] as const;

const Snowflake = ({ shape }: { shape: number }) => (
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <path d="M16 2v28M3.9 9l24.2 14M3.9 23 28.1 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    {shape % 2 === 0 && <path d="m12 7 4 4 4-4M12 25l4-4 4 4M7 13l5 1 1-5M19 23l1-5 5 1M7 19l5-1 1 5M19 9l1 5 5-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />}
    {shape % 3 === 0 && <circle cx="16" cy="16" r="3" fill="currentColor" />}
  </svg>
);

/** Seasonal decoration only. It floats over the page without intercepting any shopper input. */
const ChristmasSnowfall = () => {
  const overlay = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const root = overlay.current;
    if (!root) return;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-snowflake]"));
      nodes.forEach((node) => {
        const drift = Number(node.dataset.drift ?? 0);
        const duration = Number(node.dataset.duration ?? 18);
        const initial = Number(node.dataset.delay ?? 0);
        const spin = node.dataset.shape === "0" ? 70 : -45;
        gsap.fromTo(node,
          { y: "-12vh", x: 0, rotation: 0, autoAlpha: 0 },
          { y: "112vh", x: drift, rotation: spin, autoAlpha: 0.86, duration, delay: initial, repeat: -1, ease: "none" });

        gsap.to(node, {
          keyframes: [
            { filter: "brightness(1) drop-shadow(0 0 2px var(--snow-glow))", duration: duration * 0.22 },
            { filter: "brightness(1.25) drop-shadow(0 0 7px var(--snow-glow))", duration: duration * 0.18 },
            { filter: "brightness(1.05) drop-shadow(0 0 3px var(--snow-glow))", duration: duration * 0.28 },
            { filter: "brightness(1.4) drop-shadow(0 0 9px var(--snow-glow))", duration: duration * 0.16 },
            { filter: "brightness(1) drop-shadow(0 0 2px var(--snow-glow))", duration: duration * 0.16 },
          ],
          repeat: -1,
          delay: initial,
          ease: "sine.inOut",
        });

      });
    });

    return () => media.revert();
  }, { scope: overlay });

  return (
    <div ref={overlay} className={styles.overlay} aria-hidden="true" data-christmas-snowfall>
      {flakes.map((flake, index) => (
        <span
          key={index}
          className={styles.flake}
          data-snowflake
          data-shape={flake.shape}
          data-duration={flake.duration}
          data-delay={flake.delay}
          data-drift={flake.drift}
          style={{ left: flake.x, width: flake.size, height: flake.size }}
        >
          <Snowflake shape={flake.shape} />
        </span>
      ))}
    </div>
  );
};

export default ChristmasSnowfall;
