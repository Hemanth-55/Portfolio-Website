# Session 27 · Dec 14, 2026 · Tamil voice assistant, the central AI

**Ask (Hemi):** make the voice assistant the central AI of the company, at the centre of the room once called the war room, renamed "Tamil voice assistant". Make it look real, like a company's central AI in I, Robot, not a vortex over a table. Anyone visiting talks to it; it guides the tour and teaches the company. Hemi always keeps ultimate control. Save three GitHub repos to the company's memory (OpenJarvis, OpenUltron, DCT-Vision).

## Design (Nolan)
One presence at the heart of the company: a glass column rising from a floor dais, with a lattice of light inside (nodes on three nested shells) that turns slowly like a mind at work. A bright nucleus leans toward whoever is looking. Speaking: a ring of light climbs the column and the lattice breathes with the voice. Listening: teal. Thinking: gold and a faster turn. Inspired by the idea of a film's central intelligence; an original design, not a copy.

## Build
- `hq/tamil-central.js`: same API as `tamil-voice.js` (`mount({THREE, scene, camera, renderer, anchor, scale})`, `update(t, dt)`). Anchor it at floor level; it builds 4.1 m upward (lattice centre at 2.25 m, radius 1.15 m, dais 1.7 m).
- 7 draw calls, additive basic materials, no shadows; 2,400 nodes on computers, 1,100 on phones; ~0.04 ms per frame on the CPU in a headless test; reduced motion holds it still; a tap on the column opens the chat.
- Checked by rendering it headless (three r160, headless WebGL) at 1280×800 and 390×844, idle and speaking.
- Tamil knows about itself as the central AI (`kb-central`, recorded in Hemi's voice).

## For the office thread (Andal ships it)
- Swap the import on floor 60 to `./tamil-central.js` and mount it with `anchor: war` (floor level), hiding the old holo and, if wanted, the table.
- Rename the room: "War room" → "Tamil voice assistant" in the buttons, zone sign, places list, roster text and tour captions.

## Repos (company tech radar, private Cric-Secrets `company/tech-radar.md`)
OpenJarvis (Apache-2.0, ~21k stars): candidate for a later voice hub on Hemi's Mac, after a code review. OpenUltron (Apache-2.0, 0 stars, Windows-only, broad PC control): ideas only. DCT-Vision (MIT): later, for fast image handling in the computer-vision work. Nothing from them was installed or run.
