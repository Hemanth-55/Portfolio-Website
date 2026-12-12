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

## Round 3 (12 Dec 2026, early morning ET): the office moves to a New York rooftop

Hemi asked for the same office on a high-rise roof in New York at sunset, a roof that opens and closes with the weather, a camera that stays on the office, a lavish vintage interior, suites for him, Tamil and Kundavai, people with arms, legs, clothes and a human walk, and a physicist on staff. Live as commit cb92a3c.

- **City:** procedural Manhattan grid built in code (no map data downloaded): long avenues, short streets, rivers, a park, lower New Jersey skyline, three generic landmark towers (Art Deco spire, supertall, pencil tower). Lit windows come from a shader, so it costs one instanced draw. Buildings near our tower are capped below the roof so the view stays open. Phones get a smaller radius.
- **Sky and weather:** sunset dome shader. Every 15 minutes the page asks Open-Meteo (free, no key) for the current weather at New York. Rain, snow, strong wind or under 50°F close the roof; otherwise it stays open. The roof is two glass panels on a critically damped spring. Rain and snow fall at terminal speed and stop at the glass when it is shut. A chip shows the weather and lets visitors open or close the roof.
- **Camera:** pan is off, the target is held inside the office, zoom out stops at 80 m except during the tour, so the orbit is 360° around the office.
- **Interior:** herringbone walnut parquet, red and blue rugs, bookshelves, brass rails and mullions, glass balustrade, banker's lamps on every desk, a brass chandelier over the war room. Lights warm up during the tour.
- **Suites:** Kundavai, Tamil and Hemi each get a glass-fronted room with a desk, chesterfield loveseat, rug and brass name plaque. New tour stop: "Leadership suites".
- **People:** jointed figures (hips, knees, spine, shoulders, elbows, hands, head) dressed by department: suits, lab coats, sweaters, vests, blazers, hoodies. Walking uses an inverted-pendulum gait with counter-swinging arms; they sit, type, sip, play the arcade, and lean back in massage chairs.
- **Staff:** Raman (Chief Scientist, Sports Physics) joins the lab; Hoyte is back with ops. 47 people.
- **Checked:** headless WebGL harness, full tour at 1280x800 and 390x844, all 47 gather and disperse, no new errors.

## Round 4 (12 Dec 2026, 9:41 PM ET): New York at night, Sembiyan's palette

Hemi sent a reference picture of the city at night and asked Sembiyan for realistic night-skyline colours. Live as commit c631e38 on his "Put it live".

- Facades by type: brick, brownstone, limestone, dark glass and dark modern, each with its own window grid. Warm 2700-3200K windows in homes, cool whole floors in glass offices, a few blue TV glows. Distant facades average out so they don't shimmer.
- Night sky: navy gradient, warm light-pollution glow on the horizon, twinkling stars, a moon. The sky follows New York's clock (sunset by day, night after dark); `?sky=night` or `?sky=sunset` forces one for testing.
- Streets: sodium lamp pools, moving headlights, tail lights and yellow cabs (points moved in the shader, cheap on phones). River glints near the shore, three generic suspension bridges with lights along the cables, Brooklyn and Queens low-rise across the East River.
- Floodlit crowns on landmarks and some tall roofs, blinking red beacons, wooden water tanks on old roofs, our "Chasing 20 off 6" billboard on the neighbour roof.
- Office: warm lamps come up after dark so it stays the brightest thing on screen. Palette doc: Cric-Secrets company/sembiyan/hq-night-palette.md.
