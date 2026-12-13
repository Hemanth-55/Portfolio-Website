# Session 2026-12-13 · Floor guide that never overlaps, and real physics (branch feat/office-floors)

## The ask (Hemi)
Put the floor guide properly, without overlapping anything. Bring in Raman (Chief Scientist, Sports Physics) with Sembiyan so the office moves like the real world, with the physics behind it.

## Floor guide (Sembiyan)
- **Rule:** the guide takes only the space nothing else is using. It measures the page whenever the agent card or directory opens or closes, or the window resizes.
- **Desktop:** right column between the header buttons and the agent card. It steps down to a compact card (where you are, directions, arrows), then one line, then steps aside if there is no room.
- **Phone:** a full-width bar above the staff directory, hidden while an agent card is open. Opening the guide folds the directory, and opening the directory folds the guide.
- The old scroll hint hides below 1440 px and whenever the agent card is open.
- **Checked in a real browser** (a layout test page on a throwaway preview, since deleted): 1280×720 with and without the agent card, 500×844 with the directory folded and open.

## Physics (Raman)
Full notes with every number: Cric-Secrets `company/raman/2026-12-13-hq-office-physics.md`.
- **One wind:** 2.4 m/s at the roof with the 1/7 power law and slow gusts. The balloons and windsock agree on it.
- **Balloons:** drift downwind at wind speed instead of circling. Height comes from envelope heat: 0.018 m/s² per kelvin, a 1000 s cooling time constant, 2.5 s burner blasts, and a pilot who looks 20 s ahead (about one blast every 30 s, height steady within 2 m in a 20-minute test). The quotes are banners on the envelope, as on real balloons, and the balloons turn slowly.
- **Helicopter:** parked with rotors stopped. A start-up spools to ~413 rpm with a ~7 s time constant, then it coasts down on blade drag with a rotor brake. The tail rotor turns 5.2× the main rotor. Fast blades blur into a disc.
- **Windsock:** full at 15 knots, droops below that, and fills from the rotor downwash.
- **Cricket net:**
  - The machine bowls at 97 km/h with air drag, and the release angle is solved so the ball pitches on a good length.
  - The ball bounces at e = 0.5; impact uses e = 0.45 with a 0.5 kg effective bat at 20 m/s.
  - The soft net soaks up the ball, which then rolls to a stop.
  - The batter now stands at the crease (before, the batter stood at the bowling machine's end). The back-lift is timed to the release, with a 0.25 s downswing to impact and a high follow-through.
- **Gym:** treadmill runners now face the console and the window (they faced away). The front squat keeps the feet planted, with real 2-link leg geometry, hips sitting back and a tempo of 2 s down and 1.2 s up.
- **Safety:** physics steps are capped at 0.1 s, so a background tab can't make anything jump.
- The cricket net camera stop moved beside the batter so you see the ball arrive.

## Checks
- **Headless harness:** cricket net frame by frame (back-lift, ball, drive, follow-through), gym, helipad, balloons, arrival. 0 new errors (the one shader message is the WebGL1 glass).
- **Harness fix:** the test tool now exposes MutationObserver (its missing global made renders stall; the site itself was fine).
- **Numbers tested in Node:** the ball pitches 18.5 m from release (stumps at 24.6 m) and is hit at shin height, ~24 m/s off the bat. The rotor peaks at 412 rpm.

## Shipped
- Waiting for Hemi's yes. Preview only.
