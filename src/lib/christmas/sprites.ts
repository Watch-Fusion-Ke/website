// Browser only: draws the snow and bakes the gift artwork into small canvases once, so each frame only copies pictures.
import { GIFT_ART } from "./art";

export type SnowSprites = {
  dot: HTMLCanvasElement;
  soft: HTMLCanvasElement;
  crystals: HTMLCanvasElement[];
  light: boolean;
};

/** Share of each sprite's width that the drawn shape fills, used to draw a flake at its true size. */
export const DOT_FILL = 0.55;
export const CRYSTAL_FILL = 0.78;

const canvas = (size: number) => {
  const element = document.createElement("canvas");
  element.width = size;
  element.height = size;
  return element;
};

// On the white page pure white snow disappears, so the light theme draws pale grey-blue flakes with a white centre,
// the way snow looks against a bright sky. The dark theme draws white flakes with a faint cool glow.
export const makeSnowSprites = (theme: "light" | "dark", rand: () => number = Math.random): SnowSprites => {
  const light = theme === "light";
  const glow = "rgba(185, 212, 255, 0.6)";

  const dot = canvas(40);
  const d = dot.getContext("2d");
  if (d) {
    let fill: CanvasGradient;
    if (light) {
      fill = d.createRadialGradient(18.5, 18.5, 0, 20, 20, 12);
      fill.addColorStop(0, "#f4f7fb");
      fill.addColorStop(0.45, "#c9d4e3");
      fill.addColorStop(0.85, "rgba(150, 166, 191, 0.9)");
      fill.addColorStop(1, "rgba(150, 166, 191, 0)");
    } else {
      d.shadowColor = glow;
      d.shadowBlur = 6;
      fill = d.createRadialGradient(20, 20, 0, 20, 20, 11);
      fill.addColorStop(0, "#ffffff");
      fill.addColorStop(0.7, "rgba(255, 255, 255, 0.95)");
      fill.addColorStop(1, "rgba(255, 255, 255, 0)");
    }
    d.fillStyle = fill;
    d.beginPath();
    d.arc(20, 20, light ? 12 : 11, 0, Math.PI * 2);
    d.fill();
  }

  const soft = canvas(64);
  const s = soft.getContext("2d");
  if (s) {
    const tone = light ? "190, 203, 222" : "255, 255, 255";
    const haze = s.createRadialGradient(32, 32, 0, 32, 32, 32);
    haze.addColorStop(0, `rgba(${tone}, ${light ? 0.7 : 0.9})`);
    haze.addColorStop(0.55, `rgba(${tone}, ${light ? 0.35 : 0.5})`);
    haze.addColorStop(0.82, `rgba(${tone}, ${light ? 0.1 : 0.12})`);
    haze.addColorStop(1, `rgba(${tone}, 0)`);
    s.fillStyle = haze;
    s.fillRect(0, 0, 64, 64);
  }

  // Six-armed crystals, each with its own set of side branches.
  const crystals = Array.from({ length: 4 }, () => {
    const element = canvas(72);
    const c = element.getContext("2d");
    if (!c) return element;
    const arm = 28;
    const between = (min: number, max: number) => min + rand() * (max - min);
    const branches = [
      [between(0.28, 0.42), between(0.22, 0.36)],
      [between(0.52, 0.66), between(0.16, 0.28)],
      [between(0.76, 0.86), between(0.08, 0.16)],
    ].filter((_, i) => i < 2 || rand() < 0.6);
    c.translate(36, 36);
    c.lineCap = "round";
    c.beginPath();
    for (let a = 0; a < 6; a += 1) {
      c.save();
      c.rotate((a * Math.PI) / 3);
      c.moveTo(0, 0);
      c.lineTo(arm, 0);
      for (const [at, length] of branches) {
        c.moveTo(arm * at, 0);
        c.lineTo(arm * at + arm * length * 0.7, -arm * length);
        c.moveTo(arm * at, 0);
        c.lineTo(arm * at + arm * length * 0.7, arm * length);
      }
      c.restore();
    }
    if (light) {
      c.strokeStyle = "#9fb0c9";
      c.lineWidth = 3;
      c.stroke();
      c.strokeStyle = "#eef2f8";
      c.lineWidth = 1.1;
    } else {
      c.strokeStyle = "#ffffff";
      c.lineWidth = 2.4;
      c.shadowColor = glow;
      c.shadowBlur = 7;
    }
    c.stroke();
    return element;
  });

  return { dot, soft, crystals, light };
};

/** Bakes every gift picture to a canvas (128 pixels, 256 for picture files). Pieces appear as each one finishes loading. */
export const loadGiftSprites = (): Map<string, HTMLCanvasElement> => {
  const sprites = new Map<string, HTMLCanvasElement>();
  for (const art of GIFT_ART) {
    const source = art.svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(art.svg)}` : art.src;
    if (!source) continue;
    const side = art.svg ? 128 : 256;
    const image = new Image();
    image.onload = () => {
      const element = canvas(side);
      element.getContext("2d")?.drawImage(image, 0, 0, side, side);
      sprites.set(art.id, element);
    };
    image.src = source;
  }
  return sprites;
};
