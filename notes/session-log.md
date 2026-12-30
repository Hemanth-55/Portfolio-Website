# Build log (newest first)

## 2026-12-30: Cric Secrets AI engineering dashboard + rooftop screen (live, c9ec997, on Hemi's "Put it live")
- Done: `/hq/engine/` dashboard (overview, techniques, agents, models, evals) fed by `hq/engine/data.json`, which Cric-Secrets `company/engine/export_dashboard.py` writes; a two-sided LED screen on the east deck beside Vagupparai shows the live numbers and opens the page. Details in website-docs/31.
- Next: refresh data.json whenever the engine changes; 3D screen not viewed by the agent (no WebGL in the cloud browser).

## 2026-12-17: Hemi's helicopter, CRIC SECRETS runs across the photo, Cric Secrets floor 52 (live)
- Done: roof signs removed; an LED band runs CRIC SECRETS round all four faces of the tower over the photo; gloss-black helicopter (attack-helicopter shape, no weapons) with gold "Hemi"; floor 52 with 25 sport-expert cubicles and a players' lounge. Details in website-docs/29.
- Next: record the new tour lines in his voice; keep upgrading interiors.

## 2026-12-15: rooftop agents room, zoom anywhere, full-building tour (live, bc0cbae)
- Done: Job Hunter and AI News agents join the roster (floor 'roof'), glass agents room on the west terrace; pinch / trackpad-pinch zoom and +/- buttons (a plain wheel still walks the guide); tour = short intro, office stops, roof rooms, every lower floor, Central AI shown as a locked card, then home. Tamil's epics/Tamil-history answers went live first on Hemi's yes.
- Next: narration per stop from the voice team; live on Hemi's yes.

## 2026-12-15: phone fix for the Central AI lock (live)
- The lock hid its password box until the password env var was set, so on phones the room looked untappable. The box now always shows; the server answers "sealed" until HQ_VAULT_PASSWORD exists. Lock buttons pinned so page styles can't shift them; no auto-focus on touch screens (no surprise keyboard). Swept all 23 guide stops and the tour at 390x844 headless: no errors.

## 2026-12-14: Central AI room on floor 53, locked; war room back on floor 60 (live, 1f0ffe2)
- Done: chakravyuham of server racks, tesseract around Tamil voice assistant's column, armed guards at every gate; lock by password (env var HQ_VAULT_PASSWORD) or passkey (HQ_VAULT_PASSKEY). Details in website-docs/28.
- Next: Hemi sets the password env var; live on his yes.

## 2026-12-14: tour tells Tamil's nine-part story in Hemi's voice; seller terms are the $10 plan (live)
- Done: merged feat/tamil-knowledge (voice answers, story clips); STORY map in hq/index.html plays story-01..09 at Above New York, Inside HQ, Down the aisles, Model Lab, Meeting cubicles, Café, Rest corner, Arcade and the last stop, with the caption showing the same line; a step waits for its line (16 s cap); caption clips skip story steps. Sports Data App and the MCP connector drop the 85/15 split for the $10 monthly seller plan. Voice details in website-docs/26.

## 2026-12-14: Andal joins, phone dock and sheets, beta labels, news wall feed (live)
- Done: Andal (Head of UI/UX & Release) hired and owns deploys; phone dock with one sheet at a time; no floating department names; cover video plays on phones; beta and phase-1 labels with the $10 seller plan; drone pass down the office aisles; `hq:tour` event for narration; news wall reads the weekly Tamil AI News feed. Details in website-docs/25.

## 2026-12-14: sports brand screens across the city, blinking tower fixed (live)
- Done: ~520 brand screens in one draw call; smart glass moved 60 cm off the facade with a depth offset so it no longer flickers. Details in website-docs/23.

## 2026-12-14: drone tour into Hemi's photo, Instagram card in the office (preview)
- Done: tour opens with a drone over New York, an orbit of the smart-glass tower, a push into the photo that opens into the office; Instagram card during the office tour. Details in website-docs/22.
- Next: live on Hemi's yes.

## 2026-12-13: billboards facing the city, smart-glass tower (live)
- Done: two billboards on our tower's east and west faces facing the city; all four faces are smart glass showing Hemi's website photo as one image. Details in website-docs/21.

## 2026-12-13: smooth office on every floor, and Hoyte's video tour cover (live)
- Done: draw only the current floor, no glass transmission pass, faces only up close, lighter shadows, adaptive resolution; 18 s video tour as the HQ cover. Details in website-docs/20.
- Next: Tamil's voice assistant at the war-room table (Tamil voice team).

## 2026-12-13: people, ID cards, human camera, new floors and the Tamil.ai crown (branch feat/office-floors)
- Done: individual looks for everyone, ID cards on click, department boards, a camera that stops at walls, bigger sign plus roof crown, news and social walls, pool and spa, Arangam stadium floor with 7 agents, basketball, football and US leagues floors. Details in website-docs/18.
- Live on Hemi's yes ("Make all this and put it live"). Next: daily office and city upgrades are with the coordinator; social numbers come from the social team.

## 2026-12-13: floor guide that never overlaps, and Raman's physics (branch feat/office-floors, preview)
- Done: measured layout for the floor guide (desktop and phone); real physics for balloons, helicopter rotor, windsock, cricket net session and gym. Details in website-docs/16.
- Next: live on Hemi's yes.
## 2026-12-13: Tamil voice assistant (branch feat/tamil-voice, preview only)
- Built `/tamil/`: Jarvis-style assistant locked to Hemi by a Face ID / Touch ID passkey (PRF-encrypted vault) plus an on-device voiceprint on every command, with Face ID fallback and re-learning for illness/age. Free voices (device), free brain (Gemini key or Ollama), encrypted list and spoken reminders.
- Verified: core unit tests; `?selftest` on the preview (voice match PASS, Whisper PASS). Real Face ID/mic test is Hemi's.
- Next: Hemi tries it; merge to main only on his yes. Docs: website-docs/16.

## 2026-12-13: office floors, scroll stops and amenities (commit 73903cc, live)
- Done: 14 scroll stops across four floors with a floor guide and directions; gym with cricket net, spa washrooms, parking level, helipad, rooftop smoking lounge, quote balloons, earphones on staff; ops floor removed. Details in website-docs/15.
- Live on Hemi's yes (13 Dec, 4:16 AM ET). Next: his look on a real phone.

## 2026-12-13: real New York skyline and living city lights (commit d3e4cb2, live)
- Done: 13 landmarks at real positions and heights, Central Park in place, tour opens on the skyline, every floor lit at night with mixed colour temperatures and slow window timers. Details in website-docs/14.
- Next: Hemi's look on a real phone.

## 2026-12-13: HQ billboard and rooftop logo (commit 24033eb, live)
- Done: Cric Secrets mark, lit rooftop sign, proper billboard with three messages, two new tour stops. Details in website-docs/13.
- Live on Hemi's yes (13 Dec, 2:17 AM ET): main fast-forwarded, production deployment dpl_5VmxLGjqAjYyqpZizEnCatLAgj1j READY on hemi5.vercel.app.

## 2026-12-12 (night): HQ city at night (commit c631e38, live)
- Done: Sembiyan's night palette for the New York city, sky follows NYC clock, traffic, bridges, beacons, billboard. Details in website-docs/12.
- Next: Hemi's feedback from his phone.

## 2026-12-12 (early): HQ moves to a New York rooftop (commit cb92a3c, live)
- Done: procedural Manhattan, sunset sky, weather roof from Open-Meteo, camera held on the office, wood/brass interior, suites for Hemi/Tamil/Kundavai, jointed people in outfits with a pendulum walk, Raman the physicist. Details in website-docs/12.
- Next: Hemi's feedback from a real phone; tune city density if it stutters.

## 2026-12-11 (night): HQ office life (branch feat/office-life)
- Break wing with café, rest corner (massage chairs), meeting cubicles, arcade (Benny's Banana Quest, Neon Nova) and a console game room on leather chesterfields. Agents walk on an aisle graph and take breaks; Tour = all-hands in the war room led by Tamil, then a guided visit of each zone. Nolan and Sembiyan get desks (45 people).
- Checked in a headless WebGL harness at laptop and phone sizes; 0 page errors. Docs: website-docs/12.
- Live on Hemi's yes (before a meeting). Then Hoyte's drone camera: curved flights, hover drift, banking, cinema bars (feat/office-drone).

## 2026-12-10 (night): The story in three acts (branch feat/story-acts)
- Ask: rewrite the whole site's narrative around what Hemi is building now (Cric Secrets), told like a Christopher Nolan film but professional, still opening on "athlete turned analyst", then the résumé (education, experience, projects, skills) connected to the story. Keep colours and entrance; remove background motion that doesn't fit the story.
- Done: cold open (20 off 6, who walks out next?), Act I The Pledge, Act II The Turn, Act III The Prestige (model, agent factory, Sports Data App, tamil.datasport), back to the final over with v1 back-test numbers, then the record with act tags. Particle universe, interests and engine colophon removed; act light background. Founder · Cric Secrets added to experience; education now listed first; projects numbered P-01..P-12.
- Verified: JS syntax check, headless DOM run with 0 errors, then the Vercel preview in a browser.
- Next: Hemi reviews the preview; on his yes merge feat/story-acts into main. Docs: website-docs/10.

## 2026-11-28 (late): Sports Agent Store live + Cric Secrets MCP connector
- **Live at the permanent link https://hemi5.vercel.app** (hemi.com and hemi.vercel.app are taken; hemi5 is ours and free). The store is at /store/, the MCP endpoint at /api/mcp. Canonical and share links moved to hemi5.
- **Custom MCP connector** (`api/mcp.js`):
  - Stateless Streamable HTTP, read-only, public data.
  - Six tools: store_overview, search_agents, get_agent, chase_win_probability, company_overview, get_catalog.
  - The store loads its catalogue through it, and the try-it gets its number from it. The home page's HQ cards show live counts over MCP. If the connector is down, the store falls back to its static files.
- **Store restyled** to the portfolio palette and fonts. Added a three-step guide and a "Connected by MCP" section. One subtle "concept demo" line.
- **Computer vision:** Hemi confirmed Batting Technique CV is his own project, built with Claude.
- **Verified:** live Playwright run on desktop and iPhone, 0 errors, no overflow, connector live. Docs: website-docs/08. Link file saved on the Desktop as Website Docs/HEMI-LINK.md.
- **Next:** India Grassroots agent definitions; the Wave 2 cricket agents; sport names on repeated agent names.

## 2026-11-27 (night): Cric Secrets ops floor + transitions (branch feat/cric-office)
- Done: the Agent Office (pixel-art office where AI agents take a job and return a finished document) is now the **ops floor** under the 3D HQ at `/hq/office/`, cast as Tamil CEO, Research Analyst, Modeling Scientist, Brand & Content and Red Team. Source in `cric-office/` (React + TS + Vite; the same code runs as the local Ollama app). New transitions: portfolio portal zoom → HQ fly-in; HQ → pixel wave → ops floor and back. 14 tests pass; desktop, mobile and reduced-motion verified in a browser. New `website-docs/` notebook records every step.
- Branch / preview: feat/cric-office (from feat/v2); Vercel preview after push.
- Live: Hemi approved; main fast-forwarded to feat/cric-office (includes feat/v2) at 10:05 PM. New short link **https://hemi5.vercel.app** (Vercel project domain, added via the Vercel connector; hemi.vercel.app was taken by another account).
- Next: Try the local Agent Office with a real Ollama model. Open asks: sound button (official Spotify embed of Badass vs royalty-free loop; the track itself can't be hosted) and a "promotion studio".

## 2026-11-27: Sunset edition with avatar entrance (branch feat/v2)
- Done: retheme to the sunset portrait palette; fly-through-HEMI entrance; layered avatar hero (parallax, holographic rings, scan line, embers); hero and copy reframed to AI × Sports Consulting; new project "Tamil: an AI Agent Team" with preview animation, AI-agents filter and skill links (AI agents, Automation, Gen AI, Python, Data visualization).
- Tried and dropped: a minimal one-page redesign (GSAP + Lenis). Hemi preferred the original projects, demos and skills map.
- Later the same day: reworded to student/analyst; cinematic batting clip (logos cropped); cricket-ball cursor; smoother entrance (no flicker, continuous dolly, staggered copy); Cric Secrets made public with a Next-Batter Engine case study and a 3D HQ office (/hq/) based on the "3D AI office" idea.
- Next: Hemi reviews the preview, then merge feat/v2 into main. Waiting for his MSBA course list.

## 2026-11-25: Session memory set up
- Done: added CLAUDE.md, notes/, session skills, a quality-reviewer agent and a SessionStart hook. Added .vercelignore so these stay off the live site.
- State: site is live at hemanthkumargopi.vercel.app; latest feature is the First Computer Vision Project case study and innings-vision lab.
- Next: pick the first build task from backlog.md.

## 2026-12-15 — Glass elevator, news room, all-glass office (live on Hemi's "put it live", 03:19Z)
- Glass elevator: capsule in a U-shaped glass tunnel from the office's south-west corner up and over to the roof terrace beside the helipad; rides every ~16 s; tour step "Glass elevator" follows it.
- Agents room renamed News room, moved beside the elevator (-33.2, 11); smoking lounge moved west (-44.3, 9.5).
- Office: steel posts, beams and mullions removed; frameless glass north, south and east; gable glass roof whose panels glide down to the eaves to open.
- Rooftop CRIC SECRETS signs face the city. Bug: cloning a half-turned group gave the south sign rotation (π, 0, π), so setting y = 0 left it facing the office; fixed with rotation.set(0, 0, 0). Sign posts replaced with glass fins.

## 2026-12-16 — Voice fix, song-timed tour, navigation (live on Hemi's "Put it live", 01:37Z)
- Tamil speaks only in Hemi's recorded voice (voice team's fix: device voice removed from the HQ chat and the private /tamil app; recorded openings for news and Wikipedia answers).
- Tour timed to Hemi's song (x7beatz "Movie BGM"): cuts on the beat, holds for the hits at 0:22, 1:44 and 3:18, soft flash on each hit; rooms move on once Tamil's line ends while the song plays.
- Navigation: pan, double-click/tap to walk, WASD; phone floor taps fixed; minimisable floor guide; name signs fade near the office.
