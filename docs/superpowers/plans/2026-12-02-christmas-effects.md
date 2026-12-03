# Christmas Effects Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One site-wide Christmas layer: a 6-second welcome of snow and falling gifts once per visit, then light snow with an occasional gift.

**Architecture:** Motion maths lives in plain modules under `src/lib/christmas/` that take a random source and return new state, so vitest (node environment) can run them. Artwork is SVG markup strings baked once to off-screen canvases. One client component owns the canvas, the animation frame loop, the theme and the visit flag.

**Tech Stack:** Next.js 14 App Router, TypeScript, CSS modules, vitest. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-02-christmas-effects-design.md`

## Global Constraints

- Season: 1 December to 6 January inclusive, by the shopper's clock.
- Welcome: 6 s; 12 gifts on a computer, 7 on a phone (phone = viewport width under 768 px); about 190/110 flakes.
- Calm: 80 flakes on a computer, 45 on a phone, drawn larger than welcome flakes; one gift every 20 to 40 s.
- Visit flag: `sessionStorage` key `wf-christmas-welcome`; storage may throw, in which case the welcome plays.
- Theme: dark when `document.documentElement` has class `dark`.
- Layer: `pointer-events: none`, `aria-hidden`, `z-index: 5` (under navbar 45, WhatsApp 35, tab bar 30, cart 10/20).
- Reduced motion: nothing drawn.
- Brand colours: navy `#1E2235`, gold `#FFC516`/`#f9c92b` light, `#d4ae53` dark.

## Review Focus

- Tab hidden for minutes, then shown: no huge time step (dt capped at 0.05 s).
- Window resized from computer to phone width: counts follow the new size, no crash.
- Theme toggled while snowing: flakes switch sprite set next frame.
- `sessionStorage` throwing (private mode): welcome still plays, no error.
- Date at 6 Jan 23:59 and 7 Jan 00:00: on then off.

---

### Task 1: Season and motion

**Files:**
- Create: `src/lib/christmas/season.ts`, `src/lib/christmas/motion.ts`
- Test: `src/lib/christmas/season.test.ts`, `src/lib/christmas/motion.test.ts`

**Interfaces:**
- Produces: `isChristmasSeason(date: Date): boolean`; `type Mode = "welcome" | "calm"`; `flakeTarget(mode, phone): number`; `createFlake(world, rand, y?)`, `stepFlakes(world, dt)`, `createGift(world, rand, x?)`, `stepGifts(world, dt)`, `createWorld(width, height, rand)`, `startWelcome(world)`, `stepWorld(world, dt)`; `WELCOME_SECONDS = 6`.

- [ ] Tests: season on 1 Dec, 25 Dec, 6 Jan 23:59; off 30 Nov, 7 Jan. Flakes fall (y grows), welcome flake count reaches 190/110, after `WELCOME_SECONDS` mode is calm and the target is 80/45, calm flakes are larger than the same-depth welcome flake, gifts leave the list once below the screen, dt over 0.05 is clamped.
- [ ] Implement with the preview's numbers (`Watch Fusion/Christmas effects preview/index.html`).
- [ ] `npx vitest run src/lib/christmas` passes; commit.

### Task 2: Artwork

**Files:**
- Create: `src/lib/christmas/art.ts`; Test: `src/lib/christmas/art.test.ts`

**Interfaces:**
- Produces: `GIFT_ART: ReadonlyArray<{ id: string; svg: string; motion: "tumble" | "swing" | "flutter" | "spin"; weight: number }>`, `pickArt(rand)`.

- [ ] Tests: ten pieces, each a full `<svg ... viewBox="0 0 100 100">` with a unique id; each motion kind present; `pickArt` returns every piece over many draws.
- [ ] Port the preview's boxes, baubles, candy cane, holly, star and Santa hat; commit.

### Task 3: Component and layout

**Files:**
- Create: `src/components/ChristmasEffects.tsx`, `src/components/ChristmasEffects.module.css`, `src/components/ChristmasEffects.test.tsx`
- Modify: `src/app/layout.tsx` (render once inside the body)

- [ ] Tests (`renderToStaticMarkup`): output is an `aria-hidden` element holding a canvas; it has the overlay class. Server render draws nothing else.
- [ ] Component: on mount, stop if out of season or reduced motion; read and set the visit flag; bake sprites; run the frame loop; pause on `visibilitychange`; rebuild size on resize; clean up on unmount.
- [ ] `npm run lint && npm run typecheck && npm test && npm run build`; commit.
