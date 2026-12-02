// How the snow and the gifts move. Plain data and maths, no browser: the component draws what this module computes.
// Speeds are in CSS pixels per second, times in seconds.
import { SANTA, pickArt, type GiftArt } from "./art";

export type Rand = () => number;
export type Mode = "welcome" | "calm";
export type FlakeKind = "dot" | "soft" | "crystal";

export type Flake = {
  kind: FlakeKind;
  /** Depth from 0 (far) to 1 (near). Near flakes are larger, faster and more pushed by the wind. */
  z: number;
  size: number;
  alpha: number;
  /** The speed the flake settles at when it falls in still air. */
  fallSpeed: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** How hard the flake's own random drift pushes it sideways, and how fast that drift changes. */
  drift: number;
  driftRate: number;
  seed: number;
  rotation: number;
  spin: number;
  /** Which of the crystal drawings to use. */
  variant: number;
  /** When the flake started fading out, or null. */
  fadingSince: number | null;
};

export type Gift = {
  art: GiftArt;
  size: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  fallSpeed: number;
  rotation: number;
  spin: number;
  /** Turn about the upright axis, so a box shows its sides as it tumbles. */
  flip: number;
  flipRate: number;
  /** Rocking phase, its rate, how far it tips and how far it glides, for pieces that swing or flutter. */
  phase: number;
  phaseRate: number;
  tilt: number;
  glide: number;
  seed: number;
};

export type Sparkle = { x: number; y: number; start: number; life: number; size: number };
type Gust = { x: number; speed: number; strength: number; width: number };

export type World = {
  width: number;
  height: number;
  phone: boolean;
  rand: Rand;
  noise: (x: number) => number;
  time: number;
  mode: Mode;
  welcomeEnd: number;
  flakes: Flake[];
  gifts: Gift[];
  pendingGifts: Array<{ at: number; x: number; art?: GiftArt }>;
  sparkles: Sparkle[];
  gusts: Gust[];
  nextGust: number;
  nextGift: number;
  /** The way the wind mostly blows this visit: 1 to the right, -1 to the left. */
  windDirection: 1 | -1;
};

export const WELCOME_SECONDS = 6;
/** The longest step the world takes in one frame, so a tab left in the background does not jump on return. */
export const MAX_STEP = 0.05;
const FADE_SECONDS = 1.5;

export const isPhone = (width: number) => width < 768;

export const flakeTarget = (mode: Mode, phone: boolean) =>
  mode === "welcome" ? (phone ? 110 : 190) : phone ? 45 : 80;

const welcomeGiftCount = (phone: boolean) => (phone ? 7 : 12);
const between = (rand: Rand, min: number, max: number) => min + rand() * (max - min);

/** Smooth random values between -1 and 1 that change gradually with x (one-dimensional value noise). */
export const makeNoise = (rand: Rand) => {
  const table = Float32Array.from({ length: 1024 }, () => rand());
  return (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const u = f * f * (3 - 2 * f);
    const a = table[i & 1023];
    const b = table[(i + 1) & 1023];
    return (a + (b - a) * u) * 2 - 1;
  };
};

export const createWorld = (width: number, height: number, rand: Rand): World => ({
  width,
  height,
  phone: isPhone(width),
  rand,
  noise: makeNoise(rand),
  time: 0,
  mode: "calm",
  welcomeEnd: 0,
  flakes: [],
  gifts: [],
  pendingGifts: [],
  sparkles: [],
  gusts: [],
  nextGust: 3,
  nextGift: Infinity,
  windDirection: rand() < 0.5 ? -1 : 1,
});

export const resizeWorld = (world: World, width: number, height: number) => {
  world.width = width;
  world.height = height;
  world.phone = isPhone(width);
};

/** A new flake, above the screen unless a starting height is given. */
export const createFlake = (world: World, y?: number): Flake => {
  const { rand } = world;
  let z = Math.pow(rand(), 1.5);
  // The calm keeps fewer flakes, so it leaves out the tiny far ones and draws the rest larger, to be seen well.
  if (world.mode === "calm") z = 0.35 + 0.65 * z;
  const pick = rand();
  let kind: FlakeKind = "dot";
  let size = 1.8 + z * 5.2;
  let alpha = 0.5 + 0.45 * z;
  if (z > 0.9 && pick < 0.35) {
    kind = "soft";
    size = between(rand, 12, 22);
    alpha = between(rand, 0.25, 0.45);
  } else if (z > 0.45 && pick < 0.12) {
    kind = "crystal";
    size = between(rand, 9, 17) * (0.7 + 0.3 * z);
    alpha = 0.9;
  }
  if (world.mode === "calm" && kind !== "soft") size *= kind === "dot" ? 1.45 : 1.25;
  if (world.phone) size *= 0.9;
  const fallSpeed = (34 + z * 118) * between(rand, 0.85, 1.15);
  return {
    kind,
    z,
    size,
    alpha,
    fallSpeed,
    x: between(rand, -20, world.width + 20),
    y: y ?? between(rand, -60, -10),
    vx: 0,
    vy: fallSpeed,
    drift: between(rand, 8, 22) * (0.5 + z),
    driftRate: between(rand, 0.25, 0.8),
    seed: between(rand, 0, 1000),
    rotation: between(rand, 0, Math.PI * 2),
    spin: between(rand, -1.2, 1.2),
    variant: Math.floor(rand() * 4),
    fadingSince: null,
  };
};

export const createGift = (world: World, x?: number, chosen?: GiftArt): Gift => {
  const { rand } = world;
  const art = chosen ?? pickArt(rand);
  const depth = between(rand, 0.72, 1);
  const size = (world.phone ? between(rand, 40, 54) : between(rand, 54, 78)) * depth * (art.scale ?? 1);
  return {
    art,
    size,
    x: x ?? between(rand, size, world.width - size),
    y: -size - between(rand, 0, 30),
    vx: 0,
    vy: between(rand, 20, 60),
    fallSpeed: between(rand, 115, 175) * depth,
    rotation: between(rand, -0.6, 0.6),
    spin: between(rand, 0.7, 2) * (rand() < 0.5 ? -1 : 1),
    flip: between(rand, 0, Math.PI * 2),
    flipRate: between(rand, 0.6, 1.8),
    phase: between(rand, 0, Math.PI * 2),
    phaseRate: between(rand, 2, 3),
    tilt: between(rand, 0.45, 0.75),
    glide: between(rand, 50, 85),
    seed: between(rand, 0, 900),
  };
};

/** The heavy opening fall: full snow pouring in, gifts spread across the width over the first 4.5 seconds, a few gold sparkles. */
export const startWelcome = (world: World) => {
  const { rand, width, height, phone } = world;
  world.mode = "welcome";
  world.welcomeEnd = world.time + WELCOME_SECONDS;
  world.gifts = [];
  world.flakes = Array.from({ length: flakeTarget("welcome", phone) }, () =>
    createFlake(world, between(rand, -height * 0.5, height * 0.15)),
  );
  // One gift per slot of the width, in shuffled order, so they never bunch up on one side.
  const count = welcomeGiftCount(phone);
  const slots = Array.from({ length: count }, (_, i) => i);
  for (let i = slots.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  // Every welcome brings one Santa, in the middle slot and after the first gifts, so he is not lost at an edge.
  const middle = Math.floor(count / 2);
  world.pendingGifts = slots.map((slot) => ({
    at: world.time + (slot === middle ? between(rand, 1, 2.5) : between(rand, 0, 4.5)),
    x: ((slot + between(rand, 0.2, 0.8)) * width) / count,
    ...(slot === middle ? { art: SANTA } : {}),
  }));
  world.sparkles = Array.from({ length: phone ? 8 : 14 }, () => ({
    x: between(rand, 0, width),
    y: between(rand, 0, height * 0.7),
    start: world.time + between(rand, 0, 5),
    life: between(rand, 1.2, 2.4),
    size: between(rand, 6, 12),
  }));
  world.nextGift = world.time + between(rand, 20, 40);
};

/** Light snow already on the screen, for later pages of the same visit. */
export const startCalm = (world: World) => {
  world.mode = "calm";
  world.pendingGifts = [];
  world.sparkles = [];
  world.flakes = Array.from({ length: flakeTarget("calm", world.phone) }, () =>
    createFlake(world, between(world.rand, -world.height * 0.1, world.height)),
  );
  world.nextGift = world.time + between(world.rand, 20, 40);
};

/** Fade of a flake that is leaving, from 1 (fully shown) to 0. */
export const fadeOf = (world: World, flake: Flake) =>
  flake.fadingSince === null ? 1 : Math.max(0, 1 - (world.time - flake.fadingSince) / FADE_SECONDS);

/** How bright a sparkle is now, from 0 to 1, or -1 when it has not started or is over. */
export const sparkleLevel = (world: World, sparkle: Sparkle) => {
  const age = (world.time - sparkle.start) / sparkle.life;
  return age < 0 || age > 1 ? -1 : Math.pow(Math.sin(Math.PI * age), 2);
};

const gustAt = (world: World, x: number) => {
  let push = 0;
  for (const gust of world.gusts) {
    const d = (x - gust.x) / gust.width;
    push += gust.strength * Math.exp(-d * d);
  }
  return push;
};

const stepFlakes = (world: World, dt: number, wind: number) => {
  const { noise, time } = world;
  const target = flakeTarget(world.mode, world.phone);
  while (world.flakes.length < target) world.flakes.push(createFlake(world));
  for (let i = world.flakes.length - 1; i >= 0; i -= 1) {
    const flake = world.flakes[i];
    if (flake.fadingSince !== null && fadeOf(world, flake) === 0) {
      world.flakes.splice(i, 1);
      continue;
    }
    const gust = gustAt(world, flake.x);
    // Each flake eases towards the wind plus its own drift, near flakes faster, so no two move in step.
    const sideways = (wind + gust) * (0.45 + 0.55 * flake.z) + flake.drift * noise(flake.seed + time * flake.driftRate);
    flake.vx += (sideways - flake.vx) * Math.min(1, dt * (1.5 + flake.z * 2));
    const down = flake.fallSpeed * (1 + 0.22 * noise(flake.seed * 1.7 + time * 0.5)) - Math.abs(gust) * 0.2;
    flake.vy += (down - flake.vy) * Math.min(1, dt * 2);
    flake.x += flake.vx * dt;
    flake.y += flake.vy * dt;
    flake.rotation += flake.spin * dt;
    if (flake.x < -40) flake.x += world.width + 80;
    else if (flake.x > world.width + 40) flake.x -= world.width + 80;
    if (flake.y > world.height + flake.size * 2) {
      if (world.flakes.length > target) world.flakes.splice(i, 1);
      else world.flakes[i] = createFlake(world);
    }
  }
};

const stepGifts = (world: World, dt: number, wind: number) => {
  const { noise, time } = world;
  for (let i = world.gifts.length - 1; i >= 0; i -= 1) {
    const gift = world.gifts[i];
    const wobble = noise(gift.seed + time * 0.4);
    if (gift.art.motion === "flutter") {
      // Like a falling leaf: rocks side to side, gliding at the middle of each swing and slowing at its ends.
      gift.phase += gift.phaseRate * dt;
      gift.rotation = gift.tilt * Math.sin(gift.phase);
      gift.vx = wind * 0.5 + gift.glide * Math.cos(gift.phase);
      gift.vy = gift.fallSpeed * 0.55 * (0.45 + 0.55 * Math.abs(Math.cos(gift.phase)));
    } else if (gift.art.motion === "glide") {
      // Santa drifts down slowly in wide, lazy swings, tipping a little each way, so he reads as waving, not falling.
      gift.phase += gift.phaseRate * 0.4 * dt;
      gift.rotation = 0.3 * Math.sin(gift.phase);
      gift.vx = wind * 0.4 + gift.glide * 0.6 * Math.cos(gift.phase);
      gift.vy += (gift.fallSpeed * 0.6 - gift.vy) * Math.min(1, dt * 1.2);
    } else {
      // Heavier pieces speed up to their falling speed and feel only a third of the wind.
      gift.vy += (gift.fallSpeed - gift.vy) * Math.min(1, dt * 1.2);
      gift.vx += ((wind + gustAt(world, gift.x)) * 0.35 + 22 * wobble - gift.vx) * Math.min(1, dt * 1.5);
      if (gift.art.motion === "tumble") {
        gift.rotation += gift.spin * (1 + 0.4 * wobble) * dt;
        gift.flip += gift.flipRate * dt;
      } else if (gift.art.motion === "swing") {
        gift.phase += gift.phaseRate * 0.8 * dt;
        gift.rotation = 0.35 * Math.sin(gift.phase);
        gift.vx += 30 * Math.cos(gift.phase) * dt;
      } else {
        gift.rotation += gift.spin * 1.3 * dt;
      }
    }
    gift.x += gift.vx * dt;
    gift.y += gift.vy * dt;
    if (gift.y > world.height + gift.size * 1.5) world.gifts.splice(i, 1);
  }
};

/** Moves everything on by dt seconds (at most MAX_STEP). */
export const stepWorld = (world: World, elapsed: number) => {
  const dt = Math.min(Math.max(elapsed, 0), MAX_STEP);
  world.time += dt;
  const { rand, time } = world;

  if (world.mode === "welcome" && time >= world.welcomeEnd) {
    world.mode = "calm";
    // The farthest, smallest flakes fade out first, so the calm keeps the ones that are easy to see.
    const extra = world.flakes.length - flakeTarget("calm", world.phone);
    [...world.flakes]
      .sort((a, b) => a.z - b.z)
      .slice(0, Math.max(0, extra))
      .forEach((flake) => (flake.fadingSince = time));
  }

  world.pendingGifts = world.pendingGifts.filter((pending) => {
    if (pending.at > time) return true;
    world.gifts.push(createGift(world, pending.x, pending.art));
    return false;
  });
  if (world.mode === "calm" && time >= world.nextGift) {
    world.gifts.push(createGift(world));
    world.nextGift = time + between(rand, 20, 40);
  }

  // Gusts are waves of wind that travel across the screen, so flakes are pushed one after another, not all at once.
  if (time >= world.nextGust) {
    const direction = world.windDirection;
    world.gusts.push({
      x: direction > 0 ? -300 : world.width + 300,
      speed: direction * between(rand, 260, 380),
      strength: direction * between(rand, 35, 80),
      width: between(rand, 180, 340),
    });
    world.nextGust = time + between(rand, 5, 12);
  }
  world.gusts = world.gusts.filter((gust) => {
    gust.x += gust.speed * dt;
    return gust.x > -400 && gust.x < world.width + 400;
  });

  const wind =
    world.windDirection * (8 + 14 * world.noise(time * 0.06 + 50)) + 10 * world.noise(time * 0.13 + 300);
  stepFlakes(world, dt, wind);
  stepGifts(world, dt, wind);
  world.sparkles = world.sparkles.filter((sparkle) => time - sparkle.start < sparkle.life);
};
