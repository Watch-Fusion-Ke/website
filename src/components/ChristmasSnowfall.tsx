"use client";

import { useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "./ChristmasSnowfall.module.css";

gsap.registerPlugin(useGSAP);

const flakes = [
  { x: "8%", size: 76, duration: 28, delay: -9, sway: 42, turn: 540, image: "fern" },
  { x: "29%", size: 52, duration: 33, delay: -23, sway: -52, turn: -420, image: "plate" },
  { x: "56%", size: 84, duration: 25, delay: -14, sway: 61, turn: 720, image: "crystal" },
  { x: "83%", size: 58, duration: 31, delay: -28, sway: -43, turn: -540, image: "fern" },
  { x: "96%", size: 72, duration: 35, delay: -5, sway: 42, turn: 360, image: "plate" },
] as const;

const snowflakeImages = {
  fern: "/images/christmas/snowflake-fern.webp",
  crystal: "/images/christmas/snowflake-crystal.webp",
  plate: "/images/christmas/snowflake-plate.webp",
} as const;

/** Seasonal decoration only. It floats over the page without intercepting any shopper input. */
const ChristmasSnowfall = () => {
  const overlay = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const root = overlay.current;
    if (!root) return;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-snowflake]"));

      nodes.forEach((node, index) => {
        const duration = Number(node.dataset.duration ?? 28);
        const delay = Number(node.dataset.delay ?? 0);
        const sway = Number(node.dataset.sway ?? 0);
        const turn = Number(node.dataset.turn ?? 360);

        gsap.timeline({ repeat: -1, delay, defaults: { ease: "none" } })
          .fromTo(node,
            { y: "-18vh", rotation: 0, autoAlpha: 0 },
            { y: "48vh", rotation: turn * 0.46, autoAlpha: 0.94, duration: duration * 0.46 })
          .to(node, { y: "118vh", rotation: turn, autoAlpha: 0, duration: duration * 0.54 });

        gsap.to(node, {
          x: sway,
          duration: 3.8 + (index % 3) * 0.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        gsap.timeline({ repeat: -1, repeatDelay: 3.2 + (index % 3) * 0.9, delay: index * 1.2 })
          .to(node, { "--snow-flash": 0.9, "--snow-glow-size": "22px", duration: 0.28, ease: "power2.out" })
          .to(node, { "--snow-flash": 0, "--snow-glow-size": "9px", duration: 0.9, ease: "sine.in" });
      });
    });

    return () => media.revert();
  }, { scope: overlay });

  return (
    <div ref={overlay} className={styles.overlay} aria-hidden="true" data-christmas-snowfall>
      {flakes.map((flake) => (
        <span
          key={`${flake.x}-${flake.image}`}
          className={styles.flake}
          data-snowflake
          data-duration={flake.duration}
          data-delay={flake.delay}
          data-sway={flake.sway}
          data-turn={flake.turn}
          style={{
            left: flake.x,
            "--flake-size": `${flake.size}px`,
            "--mobile-flake-size": `${Math.round(flake.size * 0.72)}px`,
            "--flake-image": `url("${snowflakeImages[flake.image]}")`,
          } as CSSProperties}
        />
      ))}
    </div>
  );
};

export default ChristmasSnowfall;
