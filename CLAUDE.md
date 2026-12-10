# Portfolio-Website: build context

Hemi's (Hemanth Kumar Gopi) personal portfolio, "Hemanth — Beyond the Game".
Live: https://hemanthkumargopi.vercel.app
Claude: read this file, then `notes/`, at the start of every session.

## The site
- One file: `index.html` (hand-written HTML/CSS/JS, no frameworks, no build step). `og.png` is the share card; `media/` holds match clips and their posters.
- All text lives in two objects near the top of the script: `CONTENT` (story, experience, skills, contact) and `CASES` (project case studies). Change words there, not in the layout.
- Features: HEMI fly-through entrance into a layered avatar hero (media/hemi-cut, hemi-bg; sunset palette), act light background (sky tone per scene: open, dusk, night, dawn, record; no particle engine since 10 Dec 2026), a story in three acts (cold open → Act I The Pledge → Act II The Turn → Act III The Prestige → back to the final over) followed by the record (education, experience, projects, lab, skills, each tagged with its act), Immersive and Recruiter modes, project universe, analytics playground (soccer scout on real model output), ⌘K command menu, phone edition.
- `hq/index.html`: Cric Secrets HQ, a 3D office of the AI-agent company (Three.js 0.160 from jsDelivr; the only page with a dependency). Public content only: idea, roles, roadmap, held-out model results.
- `hq/office/`: the Cric Secrets ops floor, a pixel-art office where visitors give the AI agents a job. It is BUILT output: edit `cric-office/` (React + TS + Vite) and run `npm run build:portfolio`. `hq/pixel-transition.js` is the shared pixel transition.
- Each module runs in its own error boundary. Keep it that way.

## Quality bar (non-negotiable)
- **North star:** Hemi is becoming a consultant / advisor to the sports industry. Frame every output (README, demo, deck, résumé line) as decision → data → logic → recommendation → impact. See https://github.com/Hemanth-55/Tamil-/blob/main/notes/north-star.md
- Apple-level: subtle, minimal, professional, futuristic, interactive. Clear to a layman at a glance.
- Speak to tech people. No gimmicks.
- Never describe projects as done at BU.
- Keep `prefers-reduced-motion`, keyboard navigation, ARIA labels, and mobile performance intact.
- Demo data is always labeled as demo data.

## Design skills (in `.claude/skills/`, added 29 Nov 2026)
- **apple-motion** (Apple's WWDC fluid-interfaces rules for the web: springs, respond on press, interruptible, velocity handoff): use for every animation, transition and gesture on the site, and to review existing motion.
- **apple-look** (Apple's Human Interface Guidelines, 123 pages): use for app UI and as a design review lens (What / Why / Fix). It's written for apps; for web layout, take the principles, not the native controls.
- Source: https://glamorous-pencil-2e4.notion.site/Make-Claude-Design-to-Apple-s-Standard-The-Two-Skills-3f6f8ee1272181bd8c0df0df5f912e8a (MIT licences kept in each folder).

## Deploying: main = LIVE
- Every push to `main` deploys to the live site within about a minute.
- Small text fixes: commit to `main` after Hemi approves.
- Bigger changes: work on a branch (`feat/<name>`). Push it, and Vercel gives a preview URL. Hemi checks it, then merge to `main`.
- Before shipping, check the page loads without console errors on desktop and mobile widths.

## Session routine
1. **Start:** run `/session-start` (pull, read `notes/`, brief Hemi).
2. **During:** log decisions in `notes/decisions.md` and update `notes/backlog.md`.
3. **End:** run `/session-end` (log entry, commit, push).

## Files
- `notes/session-log.md`: build log, newest first
- `notes/backlog.md`: ideas, to-dos, done
- `notes/decisions.md`: lasting design and tech decisions
- `website-docs/`: Hemi's build notebook. At the end of every session add a dated write-up (ask, steps, tools/skills, problems and fixes, verification), same shape as file 02
- `.vercelignore` keeps `notes/`, `.claude/`, `CLAUDE.md`, `website-docs/` and `cric-office/` off the live site. They're still public on GitHub, so never write secrets here.

## Related
- Hemi's master context repo: https://github.com/Hemanth-55/Tamil-
