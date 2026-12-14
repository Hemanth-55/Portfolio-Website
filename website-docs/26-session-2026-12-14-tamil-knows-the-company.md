# Session 26 · Dec 14, 2026 · Tamil knows the company, and tells its story on the tour

**Ask (Hemi):** Tamil's voice assistant couldn't answer many questions; give it all the knowledge Tamil CEO has. While touring, Tamil should explain what the company builds: machine learning models for sports problems, starting with cricket strategic decisions, supplied to the Sports Data App where people buy and sell them; Hemi's models first; anyone can sell with a $10 monthly subscription; the app is beta and phase 1 is a work in progress.

## What changed
- `hq/data/tamil-knowledge.json` (built by `hq/data/build-tamil-knowledge.py`): public facts, the 53-agent roster from the HQ page, and 90 ready answers (company, Hemi, app, beta, $10 seller plan, roadmap, every department and every agent). Public facts only: the company's internal strategy, customers and security stay private.
- `api/tamil.js`: the free AI brain (Groq or Gemini, when a key is set) gets the whole knowledge file; with no key, Tamil picks the best ready answer by keyword score (agent names and intents such as hire, sell and privacy weigh more).
- Every ready answer and the 9-line tour story are recorded in Hemi's voice (private Cric-Secrets repo, `voice/lines.json`, Chatterbox Turbo on the free GitHub runner) and listed in `hq/voice/clips.json`.
- `hq/data/tamil-tour-story.json`: the tour story, beat by beat (`story-01` to `story-09`).
- `hq/tamil-host.js`: one reusable audio player that the first tap unlocks, so phones play every later line; `TamilHost.narrate(idOrText)` plays a story beat and resolves when it ends (false if muted or missing), `TamilHost.stop()` stops it.

## For the tour (office thread)
Call `await TamilHost.narrate('story-0N')` at each beat; captions can show the same text from `tamil-tour-story.json`. If it returns false, keep the caption on screen for its usual time.
