# Session 2026-12-13 · A smooth office on every floor, and Hoyte's video tour cover (branch feat/office-floors)

## The ask (Hemi)
Many floors lag; make it top quality and smooth forever. If Vercel can't handle many visitors, move to something free and better. Replace the HQ thumbnail with an immersive video tour of the company, by Hoyte. Keep Claude usage under 90% of the week.

## Why it lagged
- Every frame drew every floor of the tower, even the ones you can't see.
- The glass used a transmission material, which makes three.js render the whole scene a second time each frame.
- Every person cast shadows from every small part, and the shadow map was redrawn every frame.
- Measured draw calls per frame (headless, same views): office 10,689 → 2,564; stadium lab 1,832 → 303; pool 2,601 → 224; basketball 399 → 102.

## What changed (Sembiyan + Raman)
- **Draw only your floor:** each part of the building is tagged with its floor once the page loads; only the floor the camera is on is drawn (office and roof together). Between floors or outside below the office, everything is drawn.
- **Glass:** plain transparent material, no transmission pass.
- **Faces up close:** eyes, brows, glasses, earphones, badges and lanyards switch on within about 10 m and off beyond.
- **Shadows:** redrawn every other frame, and not at all on the indoor floors.
- **Resolution that adapts:** if a device drops below ~48 fps the render resolution steps down (to 0.7× at most), and steps back up when there is room.

## Hosting
- The site is static files on Vercel's global CDN, so many visitors at once are fine. The free plan includes 100 GB of data transfer a month. The lag was in the browser, not the hosting.
- Free fallback if traffic ever outgrows that: Cloudflare Pages (no bandwidth cap), keeping the same content.

## Hoyte's video tour cover
- 18 s, 960×540, 30 fps, rendered from the real office: dusk skyline push-in to the sign and crown, war room, desks, cricket net, pool, Stadium & Fan Lab, basketball court, ending on the Tamil.ai crown. Fades in and out so it loops cleanly.
- media/hq-tour.webm (1.4 MB) and media/hq-tour.mp4 (1.7 MB), poster media/hq-tour.webp.
- Loads only when the HQ card scrolls into view, pauses when it leaves, and is skipped for reduced motion, data saver and 2G.
- HQ section copy updated: 53 AI agents, and the new floors.

## Tamil's voice assistant
Built by the Tamil voice team; the center spot is the war-room table (`holo`). Proposed interface: `hq/tamil-voice.js` exporting `mount({ THREE, scene, camera, renderer, anchor })` and `update(t, dt)`.

## Tamil in the center (merged from feat/tamil-hq)
- The Tamil voice team's tamil-voice.js core mounts on the war-room table (`holo`, scale 2) and updates each frame; tamil-host.js adds the chat and voice panel; api/tamil.js answers and sends arrival alerts once its env vars are set (offline answers until then). See website-docs/19.
- The video tour was re-shot so the core shows in the war-room shot.
