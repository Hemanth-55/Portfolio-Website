# Session 11 · Dec 10, 2026 · Film opening, shots 1–3 (preview)

**Who:** Nolan (story) and Hoyte (camera), Cric Secrets' website team.
**Where:** `film/index.html` on branch `feat/drone-opening`. Not linked from the live site; `main` is unchanged.

## What Hemi asked for
His 3D bust from his six-view turnaround sheet, a gold swirl line around it, a drone camera that circles him and then flies into his ear to start the story. He approved building shots 1 to 3 first.

## What was built
- **Bust:** an image-based turntable. The six views (0°, 45°, 90°, 180°, 270°, 315°) were cut out with rembg (isnet-general-use, free), aligned on the plinth centre and saved as WebP (36–51 KB each). The bust always faces the camera; the view changes with the camera's bearing, with a short cross-fade between views. A true 3D mesh can replace it later without changing the camera work.
- **Shot 01 · Rise from the dark (85 mm):** the camera rises from below the plinth. A gold-coral rim light finds the silhouette first, then the fill comes up and the swirl draws itself with a spark at its tip. "I'm Hemi. / Athlete turned analyst. / Building AI for sport" lands line by line.
- **Shot 02 · The 360 (50 mm):** the camera orbits 0° → 270° and stops at each quarter for one fact (name, 7+ years of pro cricket, Chennai → Boston, founder of Cric Secrets). A floor dial and a gold needle show the bearing; the slate shows lens and degrees.
- **Shot 03 · The ear dive (50 → 24 mm):** the camera pushes into the ear with one small FPV roll, the light falls away to black, and a heartbeat card hands over to Shot 04 (Vertigo, at the nets).
- **Sound:** off by default; synthesised drone, heartbeat and crowd (no audio files).
- **Comfort and access:** scroll is damped; N and P keys jump between beats; reduced motion holds still frames at each beat; a no-WebGL fallback shows the short version; "Skip to record" is always visible.

## Checks
- Cloud browser has no WebGL, so frames were rendered with three.js r160 on headless-gl under Xvfb (desktop 1440×900 and phone 390×844) and reviewed. The fallback page was checked in the cloud browser.
- Fixed during review: ear target was measured from the image bottom instead of the plane centre; swirl radius widened so it doesn't cut across the face; cross-fade band narrowed to reduce ghosting.

## Next
Hemi reviews the preview. Then Shot 04 (Vertigo at the nets) to Shot 06.

## Fix · same night
- Hemi reported that nothing happened on scroll. Cause: the tall `#track` element that gives the page its scroll length was styled but never added to the HTML, so the page had nothing to scroll. Added it.
- Asset paths made absolute (`/film/views/...`) so `/film` without a trailing slash also loads the views.
- Added a 2D canvas renderer that uses the same camera and shot plan when a browser can't create a WebGL context, so the film still plays there.
- Moved the opening title to the left so it doesn't overlap the first fact; title and facts no longer share screen time.
- Verified by scrolling through all three shots in a real browser at 1440×900 and 500×900.
