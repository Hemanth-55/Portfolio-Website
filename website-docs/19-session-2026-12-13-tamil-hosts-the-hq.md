# 19 · Tamil hosts Cric Secrets HQ (13 Dec 2026)

**Branch:** `feat/tamil-hq` (from live main 47d8b5e) · preview only

## The ask
Hemi: put Tamil's voice assistant in the centre of the office, like Jarvis. Talk with visitors in a nice voice like a chatbot, motivate people and remind them of deadlines during work time, and tell Hemi when people enter the company.

## What was built
| File | Job |
|---|---|
| `hq/tamil-host.js` | Drop-in module (shadow DOM). "Tamil · Ask me anything" pill → chat panel with text or voice input; replies spoken with the visitor's own device voice (free). Captions between chats: motivation and roadmap reminders in New York work hours (Mon–Fri 9–6), rest lines after hours. Steps aside during the office tour. Emits `tamil:state` for the 3D figure; `window.TamilHost.open()` opens the chat. |
| `api/tamil.js` | One serverless function. `chat`: Groq (`GROQ_API_KEY`) or Gemini (`GEMINI_API_KEY`) free tiers, public facts only, JSON answers, honest offline answers with no key. `arrive`: push to Hemi via ntfy (`NTFY_TOPIC`), city + device + referrer, once per visitor per 30 min. Visitor notes ("tell Hemi…") pushed the same way, and Tamil never claims a note went when it didn't. Origin check, per-IP and daily limits, no storage. |
| `hq/tamil-voice.js` | The Jarvis core over the war-room table: `mount({ THREE, scene, camera, renderer, anchor: holo })` + `update(t, dt)`. Glowing core, wireframe shell, three rings, a voice waveform and orbiting dust; teal when listening, gold when thinking, pulses when speaking; click opens the chat. Additive basic materials, 8 draw calls, no shadows, idle off floor 60. Tested headless with three 0.160. |
| `hq/data/tamil-deadlines.json` | Public milestones Tamil reminds the floor about; add a `due` date to count down. Public site: never private deadlines. |

## Verified
- Function smoke test in Node: chat, hire flow, wrong-origin refusal, arrival, status.
- Preview in a browser: pill, panel, chips, answer from the live function.

## Hemi's steps (free)
1. Brain: make a free key at console.groq.com (or aistudio.google.com) and add it in Vercel › hemanthkumargopi › Settings › Environment Variables as `GROQ_API_KEY` (or `GEMINI_API_KEY`).
2. Visitor alerts: install the free ntfy app, subscribe to a long random topic name, and add that name as `NTFY_TOPIC`.

## Next
The office thread places Tamil's figure in the centre and wires a click on it to `TamilHost.open()`. Live only on Hemi's yes.

## Dec 14: every scripted line in Hemi's own voice
- 45 lines (greetings, motivation, roadmap, office tour narration, ready-made chat replies) are MP3s in `hq/voice/`, made in the private Cric-Secrets repo (voice/lines.json, Tamil voice workflow, Chatterbox Turbo, watermarked).
- `tamil-host.js` loads `hq/voice/clips.json` (text -> clip) and plays the clip when the text matches exactly; anything else (live AI answers, new lines) uses the visitor's device voice.
- Tour captions are narrated in his voice; a mute button shows while the tour plays.
- New line: add it to voice/lines.json, run the workflow, copy the MP3s and clips.json here.
