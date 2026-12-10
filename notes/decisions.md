# Design & tech decisions

- Single `index.html`, no frameworks, no build step
- Content lives in `CONTENT` and `CASES`, separate from layout
- main deploys live; bigger changes go through a branch preview first (2026-11-25)
- Sunset palette sampled from Hemi's portrait (magenta #FF3D7F, coral, gold #FFC857, teal #2EC4B6, plum #12060F) replaces the blue theme (2026-11-27)
- Entrance: HEMI cut out of the night sky; Enter/scroll flies through the "I" into the avatar hero. Hemi rejected a minimal one-page redesign, so the original scene-based site stays the base (2026-11-27)
- Avatar: Meta AI illustration, background removed with rembg (isnet + u2net_human_seg merged), layered parallax (sky plate, HEMI word, rings, cutout). Credited on the page as "Illustration made with Meta AI" (2026-11-27)
- Still zero runtime dependencies: no GSAP or Lenis in the shipped site (2026-11-27)
- Hemi is a student: the site says athlete → analyst; consulting/advising appears only as ambition and as a skill ("Consulting mindset") (2026-11-27)
- Cric Secrets is public now (Hemi's call): project case study with real held-out results + a 3D HQ office at /hq/. Never publish security details, credentials or private repo internals (2026-11-27)
- Batting clips re-encoded with the top 128 px cropped to remove broadcaster overlays; footage credit kept in the film room (2026-11-27)
- Cursor is a cricket ball (rolls with movement, gold ring over clickables); native cursor kept on text inputs and touch (2026-11-27)
- Ops floor (`/hq/office/`) is a separately built page (React + Vite) from `cric-office/`, like the HQ's Three.js dependency; `index.html` stays framework-free. Commit both the source and the build (2026-11-27)
- The ops floor runs only in the visitor's browser: built-in templates, no AI calls, no uploads, no server. Live AI is the local edition on Hemi's Mac (2026-11-27)
- One codebase, two editions, switched by `VITE_EDITION` in `cric-office/src/edition.ts` (2026-11-27)
- Transitions hand off through sessionStorage flags (`hq-portal`, `px-in`); reduced motion = plain links (2026-11-27)
- Every session is also written up in `website-docs/` so Hemi can explain and recreate the work (2026-11-27)
- The Sports Agent Store is now the **Sports Data App**: a marketplace to buy and sell trained sports ML models (Hemi's call). Same URL /store/; listing ids unchanged; MCP tools renamed with old names kept as aliases; HQ Agent Factory → Model Factory (2026-12-10)
- The site is told as a film (Hemi's ask, Nolan-style narrative, professional): hero unchanged, then a cold open on the final-over question, three acts (The Pledge / The Turn / The Prestige), a return to the question with the model's v1 back-test numbers, then the record (education, experience, projects, lab, skills, each tagged with its act). The particle universe, interests and engine colophon are gone: Hemi said the random background motion made no sense. The background is now act light, a sky tone set per scene (2026-12-10)
