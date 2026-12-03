import { describe, expect, it } from "vitest";
import {
  MAX_STEP,
  WELCOME_SECONDS,
  createFlake,
  createGift,
  createWorld,
  flakeTarget,
  resizeWorld,
  startCalm,
  startWelcome,
  stepWorld,
  type World,
} from "@/lib/christmas/motion";
import { SANTA } from "@/lib/christmas/art";

// A small seeded generator, so every run of the tests sees the same snow.
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const run = (world: World, seconds: number, step = 1 / 60) => {
  for (let t = 0; t < seconds; t += step) stepWorld(world, step);
};

describe("flake counts", () => {
  it("are heavier in the welcome than in the calm, and lighter on a phone", () => {
    expect(flakeTarget("welcome", false)).toBe(190);
    expect(flakeTarget("welcome", true)).toBe(110);
    expect(flakeTarget("calm", false)).toBe(80);
    expect(flakeTarget("calm", true)).toBe(45);
  });
});

describe("the welcome", () => {
  it("starts with a full fall of snow and turns calm after six seconds", () => {
    const world = createWorld(1440, 900, seeded(1));
    startWelcome(world);
    expect(world.mode).toBe("welcome");
    expect(world.flakes).toHaveLength(190);
    run(world, WELCOME_SECONDS + 0.1);
    expect(world.mode).toBe("calm");
  });

  it("drops twelve gifts on a computer and seven on a phone", () => {
    const desk = createWorld(1440, 900, seeded(2));
    startWelcome(desk);
    expect(desk.pendingGifts).toHaveLength(12);
    const phone = createWorld(390, 844, seeded(3));
    startWelcome(phone);
    expect(phone.pendingGifts).toHaveLength(7);
    run(phone, 5);
    expect(phone.pendingGifts).toHaveLength(0);
    expect(phone.gifts.length).toBeGreaterThan(0);
  });

  it("always brings exactly one Santa, somewhere in the middle of the screen", () => {
    for (const seed of [11, 12, 13]) {
      const world = createWorld(1440, 900, seeded(seed));
      startWelcome(world);
      const santas = world.pendingGifts.filter((pending) => pending.art?.id === SANTA.id);
      expect(santas).toHaveLength(1);
      expect(santas[0].x).toBeGreaterThan(1440 * 0.2);
      expect(santas[0].x).toBeLessThan(1440 * 0.8);
    }
  });

  it("thins to the calm count once the far flakes have faded", () => {
    const world = createWorld(1440, 900, seeded(4));
    startWelcome(world);
    run(world, WELCOME_SECONDS + 2);
    expect(world.flakes.length).toBe(80);
  });
});

describe("flakes", () => {
  it("fall down the screen", () => {
    const world = createWorld(1440, 900, seeded(5));
    startCalm(world);
    const before = world.flakes.map((flake) => flake.y);
    run(world, 0.5);
    const fallen = world.flakes.filter((flake, i) => flake.y > before[i]).length;
    expect(fallen).toBeGreaterThan(world.flakes.length * 0.9);
  });

  it("are drawn larger in the calm than in the welcome at the same depth", () => {
    const welcome = createWorld(1440, 900, () => 0.3);
    startWelcome(welcome);
    const calm = createWorld(1440, 900, () => 0.3);
    startCalm(calm);
    expect(createFlake(calm).size).toBeGreaterThan(createFlake(welcome).size);
  });

  it("keep the calm count on a phone after a resize from a computer", () => {
    const world = createWorld(1440, 900, seeded(6));
    startCalm(world);
    resizeWorld(world, 390, 844);
    run(world, 20);
    expect(world.flakes.length).toBe(45);
  });
});

describe("gifts", () => {
  it("leave the list once they fall below the screen", () => {
    const world = createWorld(1440, 900, seeded(7));
    startWelcome(world);
    world.nextGift = Infinity;
    run(world, 60);
    expect(world.gifts).toHaveLength(0);
  });

  it("come back in the calm every 20 to 40 seconds", () => {
    const world = createWorld(1440, 900, seeded(8));
    startCalm(world);
    expect(world.nextGift - world.time).toBeGreaterThanOrEqual(20);
    expect(world.nextGift - world.time).toBeLessThanOrEqual(40);
  });
});

describe("Santa", () => {
  it("glides down slower than a gift box falls, rocking gently instead of tumbling", () => {
    const world = createWorld(1440, 900, seeded(14));
    startCalm(world);
    const santa = createGift(world, 700, SANTA);
    world.gifts = [santa];
    const tilts: number[] = [];
    for (let i = 0; i < 300; i += 1) {
      stepWorld(world, 1 / 60);
      tilts.push(santa.rotation);
    }
    expect(santa.vy).toBeLessThan(santa.fallSpeed);
    expect(Math.max(...tilts.map(Math.abs))).toBeLessThan(0.4);
    expect(santa.size).toBeGreaterThan(54);
  });
});

describe("a long pause", () => {
  it("moves the world by one short step, not by the whole pause", () => {
    const world = createWorld(1440, 900, seeded(9));
    startCalm(world);
    stepWorld(world, 120);
    expect(world.time).toBeCloseTo(MAX_STEP);
  });
});
