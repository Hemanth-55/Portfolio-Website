# 16 · Tamil, a Jarvis-style voice assistant locked to Hemi (13 Dec 2026)

**Branch:** `feat/tamil-voice` · **Preview:** https://hemanthkumargopi-git-feat-tamil-voice-hemi10.vercel.app/tamil/ · **Not live** (main untouched)

## The ask
Hemi wants Tamil to work like Jarvis: listen to his voice, answer out loud in English with a good free voice, keep an eye on his work and remind him, and respond only to him. It should cope with his voice changing (fever, sore throat, age) and fall back to a fingerprint / Face ID check.

## Decision → data → logic → recommendation
- **Decision:** how to lock an assistant to one person, for free, on iPhone and Mac.
- **Data:** speaker recognition alone can be fooled by a recording or a close voice and drifts with illness and age. Face ID / Touch ID is a hardware biometric. Groq blocks browser calls; Gemini's free tier and on-device models don't.
- **Logic:** use both signals. Face ID / Touch ID (a WebAuthn passkey) opens Tamil and, where supported, its secret encrypts everything stored. Every command is then checked against an on-device voiceprint; anything below the bar asks for Face ID instead of answering, and learns that version of his voice for two weeks.
- **Recommendation:** a web app (PWA) at `/tamil/` he can add to his Home Screen. No server, no account, nothing about his voice leaves the device.

## How it works (files in `tamil/`)
| File | Job |
|---|---|
| `js/vault.js` | Passkey setup/unlock (platform authenticator, user verification required, UV flag checked). PRF extension derives an AES-256-GCM key; fallback is a non-extractable key in IndexedDB. |
| `js/voiceprint-worker.js` | WavLM-Base-Plus speaker verification (`Xenova/wavlm-base-plus-sv`, q8, 102 MB once) and Whisper base.en (on-device speech-to-text, 77 MB once) via transformers.js 3.8.1 in a Web Worker. |
| `js/core.js` | Voice scoring (centroid + top-3 cosine, accept ≥ 0.86), adaptive profile (24 recent samples, 60-day TTL; Face-ID-confirmed "different voice" samples 14 days), task parsing ("tomorrow at 9", "in 20 minutes"), spoken briefing. Unit tested. |
| `js/ear.js` | One-tap capture: device dictation (Web Speech API) and raw 16 kHz audio for the voiceprint from the same moment; stops after a pause. |
| `js/mouth.js` | Device voices (free, offline); ranks Premium/Enhanced English voices first, British first for the Jarvis feel. |
| `js/brain.js` | Free brains: Gemini (his own key, auto-picks the newest Flash model), Ollama on his Mac, or offline commands. |
| `js/app.js` | The orb UI, onboarding (passkey → 6 voice lines → voice pick → brain), Face ID confirm card, reminders while open, auto-lock (2 min in background, 15 min idle), `?selftest`, `?listen=1`. |

## Verification
- `core.js` unit tests (dates, intents, scoring, learning, briefing): pass.
- `?selftest` on the Vercel preview in a cloud browser: voice engine loads; same speaker 0.957 / 0.984, different speaker 0.670 (bar 0.86) → **PASS**; Whisper transcribed the JFK sample word for word.
- Onboarding renders on desktop and phone widths.
- Not testable from the cloud: Face ID, the microphone and speech on a real iPhone. Hemi's first run is the real test.

## Honest limits
- Voice matching is a second signal, not proof: a good recording or a voice clone can pass it. Face ID / Touch ID is the real lock.
- A web app can't listen for "Hey Tamil" in the background on iPhone. Hands-free start: a Siri Shortcut "Tamil" that opens `/tamil/?listen=1` (Siri itself only answers to his trained voice).
- Reminders speak while Tamil is open; push notifications would need a small server.
- Device dictation may send audio to Apple/Google; "On-device only" in settings keeps words on the phone.

## Next
1. Hemi tries the preview on iPhone (Safari) and Mac.
2. On his yes, merge to main → https://hemi5.vercel.app/tamil/ (passkey and voice are set up again there, since passkeys belong to a web address).
3. Later: sync his real task list and calendar; optional Piper neural voice.

## Live · Dec 14, 2026
Merged into `main` on Hemi's word ("merge all that we worked together in the one original hemi's website link"). Now at hemi5.vercel.app/tamil/. The passkey is tied to the web address, so the first visit there sets Tamil up fresh (Face ID, then the voice enrolment).
