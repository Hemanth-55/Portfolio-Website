# Session 2026-12-11 · Cric Secrets HQ comes to life (branch feat/office-life)

## The ask (Hemi)
When a visitor presses **Tour**, every employee gathers for a meeting in the centre of the office. Make the office bigger. Add a gaming spot where agents play the two games Hemi built with Claude, an arcade with a couch, a console football corner on brown leather vintage couches, a rest corner with massage chairs, a café, and meetings in cubicles. Tamil, Nolan and Sembiyan do the work.

## What changed (all in `hq/index.html`)
- **Bigger office:** a break wing to the east (x 20 to 36). The roadmap board now stands as a free wall between the work floor and the wing; its back side signposts the wing. The south wall is a low half wall so the camera sees in.
- **Café** by the sunset window: window bar with stools, two bistro tables, a coffee counter with a filter-coffee machine, a copper chai urn and pastries, and a menu (filter coffee, masala chai, idli and vada, sweet pongal).
- **Rest corner:** three massage chairs with a teal light strip, a rug, side tables and a floor lamp.
- **Meeting cubicles:** two booths with low partitions, a round table, three chairs and a sprint board each.
- **Arcade:** two cabinets, Benny's Banana Quest and Neon Nova: Starfall '86, with live attract screens drawn in canvas, a neon ARCADE sign and a couch for whoever's next.
- **Game room:** a big TV showing a football match (generic: no league, console or brand names or logos), a three-seat chesterfield, a club chair and a loveseat in brown leather with rolled arms and deep buttons; controllers in the players' hands.
- **People walk.** Every agent has a desk seat and can take any break spot. They walk along aisles (a small graph of horizontal and vertical lanes, shortest path by Dijkstra), never through desks. Poses: sit, stand, play, recline (massage), with a cup in the café and a controller in the game room.
- **Office life:** about a third of the team is on a break at any time; every few seconds someone leaves or comes back. The agent panel shows **Right now** (for example "Playing Neon Nova: Starfall '86").
- **Tour:** everyone walks to the war room; Tamil stands at the head of the table, leads sit, the rest stand in two rings. Tamil gives four lines of company news (public numbers only), then the meeting breaks up and the camera visits the Model Lab, cubicles, café, rest corner, arcade and game room with a caption at each, then returns home. Stop tour any time; dragging or pressing Esc also stops it. `/hq/#tour` starts the tour on load.
- **Team:** Nolan (Experience Director) and Sembiyan (Head of Web Design) now have desks: 45 people, 44 AI.
- Phone: Tour button now shows on phones; caption sits above the directory.
- Reduced motion: people teleport instead of walking; no camera glides.

## Tools and checks
- Cloud browser has no WebGL, so checks ran in a headless harness: real Three.js 0.160 on headless-gl (WebGL1) under xvfb, jsdom for the page, a simulated clock, screenshots at every tour step on 1280×800 and 390×844. Colours in those frames look washed because WebGL1 has no sRGB output; real browsers are fine.
- Result: full tour runs in about 80 s, every zone filled when the camera arrives, 0 page errors (the one shader warning is the glass material, which WebGL1 can't compile; it's the same on the live site and doesn't happen in real browsers).

## Not done
- The two games are private Claude artifacts, so visitors can't play them from the site yet. The cabinets show them; hosting the games on the site is a separate step if Hemi wants it.
- Not live: Hemi asked to hold updates; this waits on his yes. To ship: fast-forward main to feat/office-life.

## Later the same night: Hoyte's drone camera (branch feat/office-drone)
- Hemi rehired Hoyte (Director of Photography) and asked for the tour to fly like a drone with strong transitions, live before a meeting.
- Every tour move now flies a curve instead of a straight line: it rises, sweeps sideways and settles (quadratic Bézier through a lifted midpoint), on a smootherstep ease so it starts and stops softly. The eye leads the body: the camera turns to the next spot slightly before it arrives.
- The opening is a drone launch: up over the office and down into the war room, then a slow orbit while everyone walks in. At each stop the camera keeps drifting in a slow orbit, like a hovering drone. The frame banks a few degrees into turns.
- Cinema bars slide in while the tour runs, and a soft vignette appears only at top speed.
- Reduced motion: no flight, the camera cuts.
- Checked in the headless harness at 960×600 and 390×844, mid-flight and settled frames: no page errors.
