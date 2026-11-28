# 06 · Session log: 28 Nov 2026, the soundtrack button

**Branch:** `feat/music` (from `main`) · **Built with:** Claude (Opus 5.5) in the Claude app, cloud workspace.

## The ask

Earlier, Hemi wanted Tamil music on the site: Thalapathy / Anirudh, "Badass" from *Leo*. The open decision was an official Spotify embed or a royalty-free loop. Today he picked "Music button on the site" as the first job.

## Decision

**Official Spotify embed, not a hosted MP3.**
- Hosting the song file ourselves would break copyright. The embed is Spotify's own player and licence.
- Visitors who aren't signed in to Spotify hear a preview; signed-in visitors hear the full song.
- Track: Badass (From "Leo"), Anirudh Ravichander, Vishnu Edavan, 2023 (original Tamil version). `spotify:track:32qnBgfzURbwNayQIEB5W5` · https://open.spotify.com/track/32qnBgfzURbwNayQIEB5W5

## What was built

1. **A round sound button** in the header, next to Menu, with four equalizer bars. The bars move only while the song is actually playing. Recruiter mode hides it.
2. **A player card**, opened by the button.
   - Header line: "Soundtrack · Hemi's pick", then BADASS in Anton with the sunset gradient, and "From *Leo* · Anirudh Ravichander".
   - The Spotify player, plus an "Open in Spotify" link and a one-line note on preview vs full song.
   - Desktop: drops down under the header. Phone: rises above the bottom dock.
3. **Loads Spotify only on tap.** The Spotify iFrame API (`https://open.spotify.com/embed/iframe-api/v1`) is added when someone first opens the card, so no Spotify cookies or network calls for visitors who never press it, and the site stays fast.
4. **Knows when music is playing.** The API's `playback_update` event switches the equalizer on and off, and updates the button's screen-reader label ("Soundtrack playing…").
5. **Music keeps playing when the card closes.** The card is hidden with CSS visibility, not removed, so the player keeps going.
6. **Fallbacks.** If the API script is blocked (privacy extensions) or takes over 6 seconds, the plain Spotify embed iframe is used instead.
7. **Accessibility.** Button has `aria-expanded` and `aria-controls`; Esc or × closes the card and puts focus back on the button; clicking outside closes it; reduced-motion users get still bars.

## Tools and skills

- **Firecrawl search** (connector): found the official Spotify track URL (`site:open.spotify.com`). Plain web search only found Last.fm and Apple Music pages.
- **Playwright + Chromium**: tested on desktop (1440×900) and iPhone 13.
  - Spotify can't be reached from the cloud workspace, so the test swaps in a stand-in player that behaves like the real API (ready → play → `playback_update`).
  - A second run blocks the script to check the fallback.
- House rules from `CLAUDE.md`: branch first, preview, Hemi approves, then merge to `main`.

## Verification

| Check | Desktop | iPhone 13 | Script blocked |
|---|---|---|---|
| Card opens, Spotify player inside | ✓ | ✓ | ✓ (plain iframe) |
| Equalizer on while playing | ✓ | ✓ | — (can't detect without the API) |
| Esc closes, focus back on button | ✓ | ✓ | ✓ |
| Music state kept after closing | ✓ | ✓ | ✓ |
| Console errors | 0 | 0 | only the forced block |

**Still to check on a real browser:** the real Spotify embed (it can't load from the cloud workspace). Open the preview, tap the button, press play.

## Files changed

- `index.html`: button in `header.top .tools`, card `#sndCard` before `#prog`, CSS block "soundtrack", JS module `safe('music', …)`.
