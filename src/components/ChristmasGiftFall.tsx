"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "./ChristmasGiftFall.module.css";

gsap.registerPlugin(useGSAP);

type DecorationKind = "ruby-gift" | "evergreen-gift" | "santa" | "candy-cane" | "holly" | "sparkle";

type Decoration = {
  x: number;
  y: number;
  size: number;
  speed: number;
  sway: number;
  swayRate: number;
  phase: number;
  rotation: number;
  spin: number;
  opacity: number;
  glintRate: number;
  kind: DecorationKind;
};

const art: Record<Exclude<DecorationKind, "sparkle">, string> = {
  "ruby-gift": "/images/christmas/gifts/gift-red-gold.webp",
  "evergreen-gift": "/images/christmas/gifts/gift-evergreen.webp",
  santa: "/images/christmas/gifts/santa.webp",
  "candy-cane": "/images/christmas/gifts/candy-cane.webp",
  holly: "/images/christmas/gifts/holly-bell.webp",
};

const imageKinds = Object.keys(art) as Array<Exclude<DecorationKind, "sparkle">>;
const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);

const selectKind = (): DecorationKind => {
  const value = Math.random();
  if (value < 0.24) return "ruby-gift";
  if (value < 0.46) return "evergreen-gift";
  if (value < 0.58) return "santa";
  if (value < 0.72) return "candy-cane";
  if (value < 0.84) return "holly";
  return "sparkle";
};

const createDecoration = (width: number, height: number, startInView = true): Decoration => {
  const kind = selectKind();
  const sizeRange: Record<DecorationKind, [number, number]> = {
    "ruby-gift": [34, 54],
    "evergreen-gift": [32, 52],
    santa: [32, 48],
    "candy-cane": [25, 39],
    holly: [25, 38],
    sparkle: [7, 15],
  };
  const speedRange: Record<DecorationKind, [number, number]> = {
    "ruby-gift": [18, 34],
    "evergreen-gift": [19, 36],
    santa: [14, 27],
    "candy-cane": [22, 41],
    holly: [18, 33],
    sparkle: [24, 47],
  };

  return {
    x: randomBetween(-55, width + 55),
    y: startInView ? randomBetween(-55, height + 55) : randomBetween(-height * 0.2, -55),
    size: randomBetween(...sizeRange[kind]),
    speed: randomBetween(...speedRange[kind]),
    sway: kind === "sparkle" ? randomBetween(12, 42) : randomBetween(20, 58),
    swayRate: randomBetween(0.46, 1.05),
    phase: randomBetween(0, Math.PI * 2),
    rotation: randomBetween(-Math.PI, Math.PI),
    spin: randomBetween(-0.72, 0.72),
    opacity: kind === "sparkle" ? randomBetween(0.65, 0.95) : randomBetween(0.82, 0.98),
    glintRate: randomBetween(1.1, 2.4),
    kind,
  };
};

const drawSparkle = (context: CanvasRenderingContext2D, radius: number, color: string) => {
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(0, -radius);
  context.quadraticCurveTo(radius * 0.18, -radius * 0.18, radius, 0);
  context.quadraticCurveTo(radius * 0.18, radius * 0.18, 0, radius);
  context.quadraticCurveTo(-radius * 0.18, radius * 0.18, -radius, 0);
  context.quadraticCurveTo(-radius * 0.18, -radius * 0.18, 0, -radius);
  context.fill();
};

/** Colorful, non-interactive Christmas gifts and keepsakes for the seasonal design sample. */
const ChristmasGiftFall = () => {
  const overlay = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const root = overlay.current;
    const canvas = root?.querySelector("canvas");
    const context = canvas?.getContext("2d", { alpha: true });
    if (!root || !canvas || !context) return;

    const images = imageKinds.map((kind) => {
      const image = new Image();
      image.src = art[kind];
      return image;
    });

    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let elapsed = 0;
    let decorations: Decoration[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const compact = width < 768;
      const count = Math.min(compact ? 12 : 24, Math.max(compact ? 8 : 12, Math.round((width * height) / 70000)));
      decorations = Array.from({ length: count }, () => createDecoration(width, height));
    };

    const tick = (_time: number, delta: number) => {
      const seconds = Math.min(delta, 50) / 1000;
      elapsed += seconds;
      const darkMode = document.documentElement.classList.contains("dark");
      const glimmer = darkMode ? "rgba(212, 174, 83, 0.9)" : "rgba(249, 201, 43, 0.9)";
      const starColor = darkMode ? "rgb(212, 174, 83)" : "rgb(249, 201, 43)";
      const gust = Math.sin(elapsed * 0.27) * 13 + Math.sin(elapsed * 0.69) * 6;

      context.clearRect(0, 0, width, height);

      decorations.forEach((decoration) => {
        const pulse = Math.max(0, Math.sin(elapsed * decoration.glintRate + decoration.phase));
        const glint = Math.pow(pulse, 16);
        const drift = Math.sin(elapsed * decoration.swayRate + decoration.phase) * decoration.sway + gust;
        decoration.x += drift * seconds;
        decoration.y += decoration.speed * seconds;
        decoration.rotation += decoration.spin * seconds;

        if (decoration.y - decoration.size > height) {
          Object.assign(decoration, createDecoration(width, height, false));
        }
        if (decoration.x < -decoration.size * 2) decoration.x = width + decoration.size;
        if (decoration.x > width + decoration.size * 2) decoration.x = -decoration.size;

        context.globalAlpha = Math.min(1, decoration.opacity + glint * 0.3);
        context.save();
        context.translate(decoration.x, decoration.y);
        context.rotate(decoration.rotation);
        context.shadowColor = glimmer;
        context.shadowBlur = decoration.kind === "sparkle" ? 5 + glint * 12 : glint * 10;

        if (decoration.kind === "sparkle") {
          drawSparkle(context, decoration.size / 2, starColor);
        } else {
          const image = images[imageKinds.indexOf(decoration.kind)];
          if (image?.naturalWidth) {
            const halfSize = decoration.size / 2;
            context.drawImage(image, -halfSize, -halfSize, decoration.size, decoration.size);
          }
        }

        context.restore();
      });

      context.globalAlpha = 1;
    };

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      resize();
      window.addEventListener("resize", resize);
      gsap.ticker.add(tick);

      return () => {
        window.removeEventListener("resize", resize);
        gsap.ticker.remove(tick);
      };
    });

    return () => media.revert();
  }, { scope: overlay });

  return (
    <div ref={overlay} className={styles.overlay} aria-hidden="true" data-christmas-gift-fall>
      <canvas className={styles.canvas} />
    </div>
  );
};

export default ChristmasGiftFall;
