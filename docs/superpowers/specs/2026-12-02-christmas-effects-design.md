# Christmas effects: snow and falling gifts

Date: 2 Dec 2026. Status: approved by the owner on 2 Dec 2026 after a live preview.

## Why

The two earlier attempts (snowfall, PR #108; gift fall, PR #109) were liked in spirit but did not look real. The snow fell slowly and in step, swaying on one shared wave, and read as blue dots in the light theme. The gifts floated, spun at a steady rate and did not look like objects falling. The owner wants one effect that keeps the gifts and Santa things, looks real and fun, and stays professional.

## Goals

- Snow that falls at a believable speed, with depth (near flakes larger and faster) and its own random drift per flake.
- Wind that comes in gusts travelling across the screen, not one sway moving everything at once.
- Gifts and Santa things that fall with weight: boxes tumble, holly and the Santa hat rock like a falling leaf, baubles swing.
- Artwork in one style, drawn as vector shapes, in the shop's colours.
- Snow that is visible in both themes.

## Non-goals

- Gifts that shoppers can tap or catch, or any offer tied to the effect.
- A setting for shoppers to switch the effect off (reduced motion already does this).
- The Santa character image. It comes later from a ChatGPT prompt and is added as one more piece of artwork.

## Anti-goals

- Anything that covers a button, blocks a tap, or makes the products harder to look at.
- A heavy effect that drains phone batteries or slows the page.

## Approaches considered

- **A. Whole site, full effect, all the time** (the earlier PRs). Most festive, but sits over the products and the cart the whole visit.
- **B. A short welcome, then light snow.** Chosen by the owner. About 6 seconds of gifts and heavier snow once per visit, then light snow with one gift every 20 to 40 seconds.
- **C. Home banner only.** Safest, least magical.

Artwork: raster images from an image generator (the earlier PRs) against shapes drawn in code. Chosen: drawn in code, which stays sharp at any size, adds no image downloads and keeps one style. The Santa character, which is hard to draw well in code, comes from a ChatGPT image later.

## Decisions

- Welcome: about 6 seconds, once per visit (browser tab session), on whatever page the shopper lands on. 12 gifts on a computer, 7 on a phone, with a few gold sparkles.
- Calm: 80 flakes on a computer, 45 on a phone, drawn larger than the welcome flakes so they are seen well (owner asked for this after the preview). The small far flakes from the welcome fade out when the calm phase starts.
- Light theme: flakes are pale grey-blue with a white centre, like snow against a bright sky; pure white would vanish on the white page. Dark theme: white flakes with a faint cool glow.
- The layer never takes a tap, sits under the header, cart, bottom tab bar and WhatsApp button, and pauses when the tab is hidden.
- Reduced motion: no animation.

## My calls (Claude), not discussed

- Season: shown from 1 December to 6 January inclusive, by the shopper's own clock, so nobody has to remember to remove it.
- No new libraries: one canvas, the browser's own animation frame, and the motion maths in a plain module that the tests can run.
- Reduced motion shows nothing rather than the frost strip floated in the conversation; a still strip adds little.

## Left to the builder

File layout, exact numbers within the ranges above, and test coverage.

## Addendum, 2 Dec 2026: Santa

The owner supplied the Santa character as a ChatGPT image. Its faint background haze (pixels under 25% opacity) was removed and it was cut to a 320-pixel WebP.

- Every welcome brings exactly one Santa, in the middle of the screen, 1 to 2.5 seconds in.
- In the calm he is the rarest piece, so he stays a treat.
- He is drawn 1.5 times the size of a gift box and glides down slowly in wide swings, tipping gently, instead of tumbling, so his face stays readable.
