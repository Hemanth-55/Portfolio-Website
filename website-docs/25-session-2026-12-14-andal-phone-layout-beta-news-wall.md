# Session 2026-12-14 · Andal joins, phone layout, beta labels, news wall (live)

## The ask (Hemi)
Every change has to work on phones too. Hire a woman UI/UX lead with a Tamil historic name and Apple/Google-level interface skills, and have her own every deploy. No lag or blinking. Arrange the dashboards better, with simple places to scroll. Show the company cover video on phones. Mark the site and the Sports Data App as beta, phase 1 as work in progress; anyone can sell for $10 a month. No floating department names: show names on boards or when a place is clicked. A more detailed drone pass inside the office on the tour. (Tour narration and the voice agent's knowledge belong to the Tamil voice team.)

## Andal, Head of UI/UX & Release
- Named after the 8th-century Tamil poet-saint whose Thiruppavai is still sung every Margazhi morning.
- Sits in Operations next to Sembiyan (staff no. CS-055). Agent file in the Cric-Secrets repo: `.claude/agents/ui-ux-lead.md` (Apple HIG, Material 3 and WCAG; release checklist: preview, headless renders, phone and desktop viewport checks, draw-call comparison, docs, push only on Hemi's yes, confirm the deploy is ready).

## Phone layout (≤ 820 px)
- A bottom dock with Floors, Team, Tour and More. Each opens one sheet at a time above the dock: the floor guide, the staff directory, or Portfolio / Data App (beta) / War room. Sheets scroll inside themselves and never push the page.
- The agent card and the tour caption sit above the dock. Tamil's orb sits above the dock, hides while a sheet or the agent card is open, and steps aside during tour captions.
- Floating department and floor names are gone; names live on the boards and in the cards you open.

## Cover video on phones
The home page cover video now plays on phones: muted, inline, no picture-in-picture, mp4 first, started when it scrolls near view, with a retry on first touch for iOS Low Power Mode. On reduced motion or 2G it shows the poster.

## Beta and phase 1
- HQ title carries a Beta pill and "Beta · phase 1 is a work in progress".
- Home page: phase 1 card and market text say beta / work in progress; the Data App link reads "Sports Data App (beta)".
- Sports Data App: Beta tags, a banner saying phase 1 is in progress and no payments are taken yet, and the seller plan at $10 a month (planned; nothing charged during the beta).

## Tour
New stop "Down the aisles" before the Instagram stop: a low drone pass through the Model Lab rows, under the department boards, to the café window (four waypoints, about 11 s). The tour now sends an `hq:tour` event at every stop (`{i, k, txt, n}`) so the voice team can narrate each stop in Hemi's voice.

## News wall
The office news wall now reads the weekly checked feed from the Tamil AI News desk (`Hemanth-55/Tamil-AI-News`, `wall/news-wall.json` on main, public). It mixes AI in sport, sports business and AI stories (tools and learning links stay off the wall), shows six at a time and pages through twelve. If the feed can't be reached in 6 s it falls back to `hq/data/news.json`.

## Tests
- Real browser at 500×900 (a static copy of the HQ layout): header, dock, every sheet, agent card and caption checked; fixed the orb covering the agent card. Desktop 1280×760 checked too.
- All 24 scroll stops rendered headless at 390×844: no page errors (the one logged line is a Node warning about the harness loading tamil-voice.js).
- Phone tour run headless through the new aisle stop; news wall rendered with the live feed.

## Not checked
Cover video and WebGL smoothness on a real iPhone or Android (no device here).
