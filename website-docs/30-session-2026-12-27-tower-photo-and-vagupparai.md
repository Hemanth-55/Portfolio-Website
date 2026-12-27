# Session 30 · 27 Dec 2026 · The photo back on the tower, and Vagupparai

## Ask (Hemi, Tasks page)
"I don't like the picture in the wall of the Cric Secrets building. Change it to the old picture and make the picture completely applied to all the windows of the building. Make it look more appealing." Then: a teacher agent and a rooftop classroom, Vagupparai (வகுப்பறை, classroom), with privacy screens, a recliner and a board that opens a learning dashboard "like Google or Coursera". No deadlines.

## Steps
1. **Found the old picture.** The Dec 13 smart glass (`hq/media/tower-glass-*.webp`) showed his website photo, but only in the top third; the rest was blurred. Dec 17 (0fa02cc) replaced it with an ASCII portrait.
2. **Full-height wrap.** Baked two new textures (`tower-wrap-wide.webp` 768×2376, `tower-wrap-side.webp` 410×2376) from `media/hemi-cut.webp` over the sunset sky of `media/hemi-bg.webp`, scaled to cover each face from roof to street, with window mullions (1.5 m × 3.6 m panes) and a soft glass sheen baked in. One texture per face type: nothing redraws per frame, light on phones.
3. **The CRIC SECRETS band** moved from 30% to 63% down the tower, across his chest, so it never crosses his eyes. "Into the picture" goes back to the photo portal.
4. **Vagupparai.** A new deck off the east face at roof level: 15 × 12 m glass room, brass posts, glass roof with light panels, walnut floor, rug, leather recliner facing a 6.4 m smart board, side table and reading lamp, lectern, plants, warm cove light. Privacy glass animates from clear to frosted at the wall switch by the door. Nachellaiyar (new agent) stands by the board. Touching the board opens `/hq/vagupparai/`. Tour stop "Vagupparai" and floor-guide place added; roof camera bounds widened to x 56.
5. **Dashboard** (`hq/vagupparai/`): home with the teacher, stats, continue card, 6 tracks, topic chips; track pages; lesson pages with her explanation, short read, key terms, a sports example, a two-question check and a playground. 23 playgrounds in plain canvas/SVG (`labs.js`), content in `lessons.js`. Progress stays in localStorage. A Private switch blurs the numbers.
6. **Voice.** Her lines are in the Cric-Secrets voice pipeline (`voice/lines.json`, ids `vg-*`). GitHub Actions jobs weren't starting (billing), so no clips yet; the page says "Voice coming soon" and never uses a device voice.

## Tools and skills
Python/Pillow (texture bake), a headless WebGL harness (headless-gl + jsdom + @napi-rs/canvas under xvfb) for 3D renders, a jsdom harness that runs every playground and clicks every control, the cloud browser for the 2D dashboard.

## Problems and fixes
- Cloud browser has no WebGL → rebuilt the headless harness; renders day/night, desktop and 390×844.
- Overfitting chart showed a flat test curve → fewer, noisier training points and a square-root error scale, so the U-shape is clear.

## Verification
3D: tower and classroom renders day and night, privacy glass on/off, 0 errors. Dashboard: 23/23 playgrounds run with every control used, 0 errors; desktop and phone width checked in the browser.

## Status
Preview only (branch `feat/tower-photo-wrap`). Goes live on Hemi's yes; Andal ships.
