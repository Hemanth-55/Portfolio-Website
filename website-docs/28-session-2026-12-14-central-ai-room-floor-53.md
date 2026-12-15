# Session 2026-12-14 · The Central AI room, floor 53 (locked)

## The ask (Hemi)
Give the central AI its own room, away from the war room on floor 60. Make it a chakravyuham surrounded by data centres, with a tesseract feel, guarded by armed security at all times. Only Hemi gets in: a password, or Face ID / Touch ID on his laptop.

## What was built
- Floor 60: the war room is back as it was (round table, win-probability rings, the all-hands). The central AI column moved out.
- Floor 53, Central AI: seven rings of server racks (instanced, about 330 racks, blinking lights), each ring's single opening turned further round so the path to the centre is a spiral, as in the chakravyuham. Glowing rings on the floor and a grid of light overhead.
- The centre: Tamil voice assistant's column (hq/tamil-central.js by the voice team) inside a slowly turning tesseract, a 4D cube drawn in light.
- Security: guards in tactical black with rifles at every gate and two at the lift.
- The room is in the floor guide as "Central AI" on floor 53; scrolling and arrows skip it, a tap asks for the lock.

## The lock (api/hq-vault.js + hq/vault.js)
- Password: checked on the server against the env var HQ_VAULT_PASSWORD, which Hemi sets himself in Vercel. It is never in the code. Wrong tries wait ~1 s. A right one gives a 12-hour, HttpOnly cookie.
- Face ID / Touch ID: a passkey on his laptop. After the first password entry the lock offers to set it up and shows one line to paste into the env var HQ_VAULT_PASSKEY (the public key only). The server checks the challenge, the site, user presence and verification, and the signature.
- With no password set, the room stays sealed for everyone.
- Honest limit: this hides a room on a public website. The 3D code itself is public, so nothing secret belongs in the room.

## Tests
Headless renders of floor 53 (desktop, phone, a guard at a gate) and the war room: no page errors. Not tested: the lock on the live site (needs the env var) and Face ID / Touch ID on a real laptop.
