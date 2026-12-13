# Session 2026-12-13 · A real billboard and our name on the roof (branch feat/office-billboard)

## The ask (Hemi)
Speed up the office design with cooler angles, give the company a proper billboard, and build a cool logo for the company's rooftop. Sembiyan (Head of Web Design) did the design with Nolan and Tamil.

## What changed (all in `hq/index.html`)
- **The Cric Secrets mark:** a cricket ball drawn as a single gold rim, its seam as two curved lines with stitch dots, and a coral point where the rim breaks: the next decision. Drawn in canvas by `drawMark()`, so the sign, the billboard and future pages share one mark.
- **Rooftop sign:** CRIC SECRETS channel letters with the mark, on a steel scaffold at the north edge of the roof, facing the city. Brass by day; after dark the letters light up with a soft glow and a row of work lights. Nothing crosses the name (braces sit under the letters). Invisible from behind, so the view out of the office is unchanged.
- **Billboard:** the neighbour's flat sign is now a proper New York rooftop billboard: lattice legs, cross-bracing, a catwalk with a brass rail and six gooseneck lamps that wash the face from below and brighten at night. Moved north-east so it no longer sits behind our sign.
- **Three messages, one every 6 s,** with a dip (fade out, then fade in) instead of a cross-dissolve: "Chasing 20 off 6. Who walks out next?", "AUC 0.915 on 2,451 chases it never saw" (the held-out test already shown in the war room) and the logo with "Every ball is a decision."
- **Tour:** two new stops before the end: "On the roof" (the sign, framed straight on; pulled back on phones) and "The billboard" (the camera flies to it and holds for all three messages).
- Reduced motion: the billboard switches messages without fading.

## Tools and checks
- Headless harness: real Three.js 0.160 on headless-gl (WebGL1) under xvfb, jsdom, napi canvas with the Anton and JetBrains Mono fonts, page timers on a simulated clock, screenshots at the new tour stops on 1280×800 and 390×844, at night and at sunset.
- Result: 0 new errors. The one shader message is the glass material on WebGL1 (same as the live site; real browsers use WebGL2).

## Shipped
- Hemi said "Put it live" (13 Dec, 2:17 AM ET). main fast-forwarded to feat/office-billboard; hemi5.vercel.app/hq/ serves the new page.
