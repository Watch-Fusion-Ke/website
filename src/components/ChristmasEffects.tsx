"use client";

import { useEffect, useRef } from "react";
import { isChristmasSeason } from "@/lib/christmas/season";
import {
  createWorld,
  fadeOf,
  resizeWorld,
  sparkleLevel,
  startCalm,
  startWelcome,
  stepWorld,
  type Flake,
  type World,
} from "@/lib/christmas/motion";
import { CRYSTAL_FILL, DOT_FILL, loadGiftSprites, makeSnowSprites, type SnowSprites } from "@/lib/christmas/sprites";
import styles from "./ChristmasEffects.module.css";

/** Set for the rest of the browser tab's visit once the welcome has played. */
export const WELCOME_KEY = "wf-christmas-welcome";

// Returns true the first time it is asked in a visit. If storage is blocked, the welcome plays.
const firstPageOfVisit = () => {
  try {
    if (sessionStorage.getItem(WELCOME_KEY)) return false;
    sessionStorage.setItem(WELCOME_KEY, "1");
  } catch {
    // Private browsing can refuse storage; showing the welcome again is harmless.
  }
  return true;
};

/**
 * Snow and falling gifts for the Christmas season: a six-second welcome on the first page of a visit, then light snow
 * with a gift now and then. It never takes a tap, stops when the tab is hidden and stays off for reduced motion.
 */
const ChristmasEffects = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !isChristmasSeason(new Date())) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const snow: Record<"light" | "dark", SnowSprites | null> = { light: null, dark: null };
    const gifts = loadGiftSprites();
    const world: World = createWorld(window.innerWidth, window.innerHeight, Math.random);
    let ratio = 1;
    let frame = 0;
    let last = 0;
    let started = false;

    const resize = () => {
      resizeWorld(world, window.innerWidth, window.innerHeight);
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(world.width * ratio);
      canvas.height = Math.round(world.height * ratio);
    };

    const drawFlake = (flake: Flake, sprites: SnowSprites) => {
      const strength = sprites.light && flake.kind !== "soft" ? Math.max(flake.alpha, 0.78) : flake.alpha;
      context.globalAlpha = strength * fadeOf(world, flake);
      if (flake.kind === "crystal") {
        const half = flake.size / CRYSTAL_FILL / 2;
        const cos = Math.cos(flake.rotation);
        const sin = Math.sin(flake.rotation);
        context.setTransform(ratio * cos, ratio * sin, -ratio * sin, ratio * cos, ratio * flake.x, ratio * flake.y);
        context.drawImage(sprites.crystals[flake.variant], -half, -half, half * 2, half * 2);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
      } else if (flake.kind === "soft") {
        const half = flake.size / 2;
        context.drawImage(sprites.soft, flake.x - half, flake.y - half, flake.size, flake.size);
      } else {
        const half = flake.size / DOT_FILL / 2;
        context.drawImage(sprites.dot, flake.x - half, flake.y - half, half * 2, half * 2);
      }
    };

    const draw = () => {
      const dark = document.documentElement.classList.contains("dark");
      const theme = dark ? "dark" : "light";
      const sprites = (snow[theme] ??= makeSnowSprites(theme));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, world.width, world.height);

      // Far snow first, then the gifts, then the near snow, so the gifts fall inside the snow rather than on top of it.
      for (const flake of world.flakes) if (flake.z < 0.7) drawFlake(flake, sprites);

      context.globalAlpha = 1;
      for (const gift of world.gifts) {
        const picture = gifts.get(gift.art.id);
        if (!picture) continue;
        // A tumbling box narrows and widens as it turns, but never goes edge-on.
        const squeeze = gift.art.motion === "tumble" ? 0.72 + 0.28 * Math.cos(gift.flip) : 1;
        const cos = Math.cos(gift.rotation);
        const sin = Math.sin(gift.rotation);
        const half = gift.size / 2;
        context.setTransform(ratio * cos * squeeze, ratio * sin * squeeze, -ratio * sin, ratio * cos, ratio * gift.x, ratio * gift.y);
        context.drawImage(picture, -half, -half, gift.size, gift.size);
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      context.fillStyle = dark ? "#d4ae53" : "#f2b705";
      for (const sparkle of world.sparkles) {
        const level = sparkleLevel(world, sparkle);
        if (level < 0) continue;
        const r = sparkle.size / 2;
        const x = sparkle.x;
        const y = sparkle.y + (world.time - sparkle.start) * 15;
        context.globalAlpha = level;
        context.beginPath();
        context.moveTo(x, y - r);
        context.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
        context.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
        context.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
        context.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
        context.fill();
      }

      for (const flake of world.flakes) if (flake.z >= 0.7) drawFlake(flake, sprites);
      context.globalAlpha = 1;
    };

    const tick = (now: number) => {
      stepWorld(world, last ? (now - last) / 1000 : 0);
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    };

    const play = () => {
      if (reducedMotion.matches || document.hidden || frame) return;
      if (!started) {
        started = true;
        if (firstPageOfVisit()) startWelcome(world);
        else startCalm(world);
      }
      frame = requestAnimationFrame(tick);
    };

    const onMotionChange = () => {
      if (reducedMotion.matches) {
        stop();
        context.clearRect(0, 0, canvas.width, canvas.height);
      } else play();
    };
    const onVisibility = () => (document.hidden ? stop() : play());

    resize();
    play();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <div className={styles.overlay} aria-hidden="true" data-christmas-effects>
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
};

export default ChristmasEffects;
