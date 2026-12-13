# Session 2026-12-13 · The real New York skyline (branch feat/office-skyline)

## The ask (Hemi)
Make the city behind the office look like New York when the tour starts: the iconic building shapes of the real skyline. Look at Google Maps' 3D view, or find free New York 3D models.

## Sources and why we modelled it ourselves
- Google Maps' 3D buildings can't be copied into a site (Google's terms forbid extracting them).
- New York City's free 3D building model (NYC Open Data) is several gigabytes, far too heavy for a web page.
- So each landmark is modelled in code from its real position (latitude and longitude, placed on the Manhattan grid, which runs 29° off true north) and its real height in metres. Downtown is pulled closer so it still shows through the evening haze.

## What changed (all in `hq/index.html`)
- **Landmarks:** Empire State Building (setbacks, mooring mast, antenna, 443 m), Chrysler Building (terraced crown and needle, 319 m), One Vanderbilt (427 m), Bank of America Tower (366 m), 432 Park Avenue (426 m), Central Park Tower (472 m), 111 West 57th (stepped top, 435 m), Citigroup Center (stilts and 45° roof, 279 m), One World Trade Center (a square that twists into an octagon, spire, 541 m), 30 and 35 Hudson Yards (with the sky deck), the Flatiron Building and the Woolworth Building. Crowns are floodlit after dark; every tall top has a red aircraft beacon.
- **Ordinary blocks** stay below the landmarks, and tall masonry blocks get the 1916-zoning "wedding cake" setbacks.
- **Central Park** moved to where it really is: from 59th Street north, between Fifth and Eighth Avenues.
- **Tour opening:** the tour now opens on the skyline: the Empire State Building in front, One World Trade Center behind it on the horizon. After 3 seconds the camera glides down to the office.
- A little less haze (fog 300 to 4,400 m) so downtown reads.

## Checks
- Headless harness (Three.js 0.160 on headless-gl under xvfb, jsdom, simulated clock): opening shot and skyline views at 1280×800 and 390×844, at night and at sunset. 0 new errors (the one shader message is the glass material on WebGL1; real browsers use WebGL2). Harness colours look washed out; real browsers don't.

## Shipped
- Hemi said "Put it live" (13 Dec, 3:23 AM ET) for the skyline and the lights; main fast-forwarded to d3e4cb2, production READY on hemi5.vercel.app.

## Later the same night: New York lights come alive (Sembiyan)
- Hemi asked for livelier lights on every floor and a more realistic New York, with Sembiyan trained on stronger palettes and immersive lighting (Sembiyan's playbook: Cric-Secrets company/sembiyan/immersive-lighting-playbook.md).
- About 85% of windows lit at night; office floors cool white (4,000 to 5,000 K), homes warm (2,700 to 3,000 K), lobbies 3,500 K, a few TV blues and rare magenta and teal accents.
- Windows switch on and off on their own slow timers (20 to 60 s), so the city never looks frozen.
- Walls fall back into the dark at night, so the windows carry the city.
- Far away, towers read as lit and dark floor bands instead of a flat glow.
