# Session 2026-12-13 · Seat Explorer 3D, a stadium ticketing concept (branch feat/arena-tickets)

## The ask (Hemi)
Start a stadium ticketing and fan engagement department, with agents named after Tamil historic figures, and build a 3D ticket-selling website in a realistic version of a US stadium. Sell the idea to teams; everything should grow the sports business side. The camera should only see what a person could, never through walls.

## Who built it
Arangam, the new department: Rajasimha (3D venue) with Sembiyan (web design), Kulothunga Chola I (pricing and No-Show Radar), Kopperuncholan (loyalty), Raman (shade physics). Research brief: a private Claude Doc, "Arangam: stadium revenue and fan experience research".

## What it is
- New page `arena/index.html`, one file, Three.js 0.160 from jsDelivr (same as the HQ). Linked from the Cric Secrets case on the home page.
- A Boston ballpark modeled on Fenway Park's published shape: LF 310 ft, deep CF 420 ft, RF 302 ft, 37 ft wall with Wall Top seats, low bowl, grandstand under a roof held up by steel posts, Roof Box seats, bleachers. About 21,500 seat instances in 84 sections; each stands for ~1.7 real seats in the totals.
- Three demo games (rivalry night, Sunday day game, midweek golden hour). Each changes light, demand, prices and no-shows.
- Click or tap a section (or use "Jump to a section"): model price, resale today, value score, distance to the plate, how much the seat faces the plate, shade at first pitch, walk to food, steel post in view, No-Show Radar estimate, whole-visit bundle.
- "View from seat" flies to seated eye height (1.15 m) and only turns the head (yaw ±80°, pitch limited); zoom is like binoculars. Overview orbit never goes below the roofline or pans, so the camera never passes through a wall.
- Colour seats by price, value or no-shows.
- Clearly labelled concept: not affiliated with the team or the ballpark, demo data, no tickets sold.

## The model (real geometry, demo numbers)
- Shade: a ray from each section's middle seat toward the sun (Boston, home plate facing ~45° NE) against the roof, walls and stands.
- Post in view: 2D test of the sightline from the seat to the plate against each roof post (0.55 m).
- Value score: 46% distance to the plate, 20% facing the plate, 14% shade (game-dependent), 20% walk to food; -14 for a post in view.
- Price = tier base × game demand × (0.78 + 0.44 × value/100), rounded to $5. Resale = price × game resale factor. All demo.

## Problems and fixes
- Flat surfaces faced down (invisible from above): shapes now drawn as (x, -z) and rotated -90°.
- Roof Box and Wall Top stands had risers and back walls down to the ground, which put a wall in front of grandstand seats: stands now take a base height.
- Aisles were 50% of every section: aisle width is now a share of one section.
- Sections behind home were twice the size of the rest: sections are now equal slices measured halfway up each stand.
- Seat view showed the picked section in gold right in front of you: highlight is off while seated.

## Checks
- Headless WebGL harness (xvfb + headless-gl + jsdom, sim clock): overview, day, price colours, card, seat views (field box, grandstand with a post in view, wall top), night. 0 page errors.

## Live
- 13 Dec 2026, 11:15 AM ET, on Hemi's word ("Put it live"): main fast-forwarded to 7807e04; production deployment dpl_ABBZFeKc3yLS1CrWgPJwcETrDLXG READY; hemi5.vercel.app/arena/ serves the new page.

## Speed round (13 Dec, evening; Hemi: "the ball park ... has some lags")
- Draws only when something changes (camera move, look-around, colours, game switch); when still, the GPU does nothing. Before: every frame, ~60 times a second.
- Seats are a 4-triangle folded plate (was 36 triangles): about 134,000 triangles per frame, down from about 867,000; draw calls 61, down from 98.
- Shadows drawn once per game (the sun only moves when the game changes); simpler shadow filter on phones; the city no longer casts shadows.
- Sharper limits: pixel ratio 1.3 on phones and 1.5 on computers, and it steps down by itself if frames run slow while moving, then back up.
- Checked in the headless WebGL harness: same views, 0 errors, 0 frames drawn while idle.
- Live 13 Dec 2026, ~9 PM ET, on Hemi's word ("Put it live").
