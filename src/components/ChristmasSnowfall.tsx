"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import styles from "./ChristmasSnowfall.module.css";

gsap.registerPlugin(useGSAP);

type ParticleKind = "dot" | "flake" | "bokeh" | "crystal";

type Particle = {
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
  twinkleRate: number;
  kind: ParticleKind;
  imageIndex: number;
};

const imageSources = [
  "/images/christmas/snowflake-fern.webp",
  "/images/christmas/snowflake-crystal.webp",
  "/images/christmas/snowflake-plate.webp",
] as const;

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);

const createParticle = (width: number, height: number, startInView = true): Particle => {
  const sample = Math.random();
  const kind: ParticleKind = sample < 0.57 ? "dot" : sample < 0.85 ? "flake" : sample < 0.96 ? "bokeh" : "crystal";
  const size = kind === "dot"
    ? randomBetween(1.3, 3.5)
    : kind === "flake"
      ? randomBetween(3.5, 8.5)
      : kind === "bokeh"
        ? randomBetween(16, 38)
        : randomBetween(20, 34);

  return {
    x: randomBetween(-size, width + size),
    y: startInView ? randomBetween(-size, height + size) : randomBetween(-height * 0.18, -size),
    size,
    speed: kind === "crystal" ? randomBetween(12, 24) : kind === "bokeh" ? randomBetween(9, 20) : randomBetween(20, 53),
    sway: kind === "crystal" ? randomBetween(12, 25) : randomBetween(8, 38),
    swayRate: randomBetween(0.48, 1.25),
    phase: randomBetween(0, Math.PI * 2),
    rotation: randomBetween(0, Math.PI * 2),
    spin: randomBetween(-0.9, 0.9),
    opacity: kind === "bokeh" ? randomBetween(0.05, 0.13) : kind === "dot" ? randomBetween(0.34, 0.7) : randomBetween(0.4, 0.82),
    twinkleRate: randomBetween(1.1, 2.8),
    kind,
    imageIndex: Math.floor(Math.random() * imageSources.length),
  };
};

const drawFlake = (context: CanvasRenderingContext2D, radius: number, color: string) => {
  context.strokeStyle = color;
  context.lineWidth = Math.max(0.7, radius * 0.13);
  context.lineCap = "round";
  context.beginPath();

  for (let arm = 0; arm < 6; arm += 1) {
    context.save();
    context.rotate((Math.PI / 3) * arm);
    context.moveTo(0, 0);
    context.lineTo(radius, 0);
    context.moveTo(radius * 0.54, 0);
    context.lineTo(radius * 0.76, -radius * 0.2);
    context.moveTo(radius * 0.54, 0);
    context.lineTo(radius * 0.76, radius * 0.2);
    context.restore();
  }

  context.stroke();
};

/** A light, non-interactive snow layer with independently drifting particles. */
const ChristmasSnowfall = () => {
  const overlay = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const root = overlay.current;
    const canvas = root?.querySelector("canvas");
    const context = canvas?.getContext("2d", { alpha: true });
    if (!root || !canvas || !context) return;

    const images = imageSources.map((source) => {
      const image = new Image();
      image.src = source;
      return image;
    });

    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let elapsed = 0;
    let particles: Particle[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const compact = width < 768;
      const count = Math.min(compact ? 32 : 80, Math.max(compact ? 18 : 22, Math.round((width * height) / 16000)));
      particles = Array.from({ length: count }, () => createParticle(width, height));
    };

    const tick = (_time: number, delta: number) => {
      const seconds = Math.min(delta, 50) / 1000;
      elapsed += seconds;
      const darkMode = document.documentElement.classList.contains("dark");
      const snowColor = darkMode ? "rgba(245, 250, 255, 0.96)" : "rgba(111, 154, 187, 0.96)";
      const glowColor = darkMode ? "rgba(221, 241, 255, 0.94)" : "rgba(105, 161, 203, 0.74)";
      const gust = Math.sin(elapsed * 0.31) * 10 + Math.sin(elapsed * 0.77) * 4;

      context.clearRect(0, 0, width, height);

      particles.forEach((particle) => {
        const twinkleWave = Math.max(0, Math.sin(elapsed * particle.twinkleRate + particle.phase));
        const glint = Math.pow(twinkleWave, 14);
        const drift = Math.sin(elapsed * particle.swayRate + particle.phase) * particle.sway + gust;
        particle.x += drift * seconds;
        particle.y += particle.speed * seconds;
        particle.rotation += particle.spin * seconds;

        if (particle.y - particle.size > height) {
          Object.assign(particle, createParticle(width, height, false));
        }
        if (particle.x < -particle.size * 2) particle.x = width + particle.size;
        if (particle.x > width + particle.size * 2) particle.x = -particle.size;

        const pulseOpacity = Math.min(1, particle.opacity + glint * 0.45);
        context.globalAlpha = pulseOpacity;
        context.save();
        context.translate(particle.x, particle.y);
        context.rotate(particle.rotation);

        if (particle.kind === "bokeh") {
          const radius = particle.size / 2;
          const haze = context.createRadialGradient(0, 0, 0, 0, 0, radius);
          haze.addColorStop(0, darkMode ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.82)");
          haze.addColorStop(0.56, darkMode ? "rgba(224,240,255,0.14)" : "rgba(174,204,226,0.25)");
          haze.addColorStop(1, "rgba(255,255,255,0)");
          context.fillStyle = haze;
          context.beginPath();
          context.arc(0, 0, radius, 0, Math.PI * 2);
          context.fill();
        } else if (particle.kind === "crystal" && images[particle.imageIndex]?.naturalWidth > 0) {
          context.shadowColor = glowColor;
          context.shadowBlur = 4 + glint * 16;
          context.filter = darkMode ? "brightness(1.32)" : "brightness(0.9) contrast(1.18)";
          const halfSize = particle.size / 2;
          context.drawImage(images[particle.imageIndex], -halfSize, -halfSize, particle.size, particle.size);
          context.filter = "none";
          context.shadowBlur = 0;
        } else if (particle.kind === "flake") {
          context.shadowColor = glowColor;
          context.shadowBlur = 1 + glint * 9;
          drawFlake(context, particle.size / 2, snowColor);
          context.shadowBlur = 0;
        } else {
          const radius = particle.size / 2;
          context.fillStyle = snowColor;
          context.shadowColor = glowColor;
          context.shadowBlur = glint * 10;
          context.beginPath();
          context.arc(0, 0, radius, 0, Math.PI * 2);
          context.fill();
          context.shadowBlur = 0;

          if (glint > 0.74) {
            context.globalAlpha = glint * 0.95;
            context.fillStyle = "rgba(255,255,255,1)";
            context.beginPath();
            context.arc(0, 0, Math.max(0.8, radius * 0.45), 0, Math.PI * 2);
            context.fill();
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
    <div ref={overlay} className={styles.overlay} aria-hidden="true" data-christmas-snowfall>
      <canvas className={styles.canvas} />
    </div>
  );
};

export default ChristmasSnowfall;
