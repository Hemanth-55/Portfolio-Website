# 29 · Dec 17, 2026: Hemi's helicopter, CRIC SECRETS running across the photo, the Cric Secrets floor (52)

## Ask (Hemi, Dec 16)
- The CRIC SECRETS billboard should be a screen running on top of his photo, not a sign on top of the office.
- Park a private jet on the helipad as Hemi's jet: black, "Hemi" written on it in an elegant, classy way (reference: a long-range business jet; "like Drake's jet, but black").

## What changed (hq/index.html)
- **Roof signs removed.** The two CRIC SECRETS channel-letter signs on the north and south roof edges are gone (`SIGN` stays an empty object so `billboard()` skips it).
- **Running LED band over the photo.** `buildTicker()`: one 2048×256 canvas (brass hairlines, the Cric Secrets mark, CRIC SECRETS, EVERY BALL IS A DECISION) on four planes 3.25 m off the tower, across the chest of the smart-glass photo (30 % down from the top, under the face). Each face gets a clone of the texture with `repeat = width / 64 m` and an offset equal to the distance already travelled round the tower, so the text runs continuously round all four corners. `tickerFrame()` slides the offset at 5 m/s (skipped with reduced motion). Brightness follows night like the glass.
- **Hemi's jet** replaces the VIP helicopter on the pad (`buildJet()`): 19 m long, 17 m span, gloss black. Lathe fuselage with an evenly spaced profile so the livery maps straight: warm-lit oval windows and a brass pinstripe on both sides. Swept wings with winglets and red/green nav lights, two rear engines with brass intake lips, T-tail with a brass cap and a white strobe. "Hemi" in gold copperplate (Pinyon Script, Google Fonts) on both sides of the fin and forward of the cabin windows. Paint is Phong with a small baked cube map of the night city (no PMREM pass, works on every phone and WebGL1).
- **Tour:** "Helipad" now frames the jet from the open west side; "On the roof" now flies to the running band. Both captions changed, so those two lines have no recording in Hemi's voice yet and show as text.

## Problems and fixes
- Black paint read as a silhouette at night: no environment map in the scene. A baked cube of the city at night gives the gloss something to reflect.
- A 1024×384 script texture got mixed up with the news-room screen in the WebGL1 test harness (non-power-of-two resize path). Switched it to 1024×256; real browsers were never affected (WebGL2).

## Verification
- Headless harness rebuilt (three 0.160 on headless-gl under xvfb, jsdom, napi canvas with Anton, JetBrains Mono, Manrope and Pinyon Script, simulated clock). Laptop 1280×800 at night and at sunset, phone 390×844 at night: helipad, roof and billboard tour steps plus close-ups of the jet and two views of the band. 0 page errors.
- Not checked on a real iPhone or laptop browser.

## Round 2 (same day): back to a helicopter, and the Cric Secrets floor
- **Hemi:** "It doesn't make sense for a jet to be here. Keep the essence but go back to helicopter", with a photo of an attack helicopter as the shape. `buildJet()` became `buildHeli()`: a 15 m lathe body whose nose dips (vertex droop forward of z −3), stepped tandem bubble canopies with brass frames, two engine nacelles on top with brass intake lips, drooped stub wings with brass tips (no weapons), five-blade 15 m rotor with brass tips, swept fin with a three-blade tail rotor, tricycle gear. Same gloss black (Phong + the baked night cube), brass pinstripe, gold "Hemi" on both sides of the boom and under the canopy. `HELI.rotor/tail/blade/disc` are rebuilt, so Raman's start-up and coast-down cycle still runs.
- **Cric Secrets floor, 52** (Hemi's Dec 17 ask, relayed from the plan thread): 25 cubicles in a 5 × 5 grid, one per group in `store/data/catalog.json`. Walnut partitions, frosted band and brass caps are six InstancedMeshes for all 25. Each cubicle has a desk, a plant and a two-sided nameplate (sport, and the expert's name once `AGENTS` has an entry with `floor: 'experts', sport: <key>`; those experts are seated automatically with `floorPerson`). East wing: the players' lounge (linear fireplace in marble with a flickering flame and its own light, three chesterfields, marble coffee table, decanter, brass floor lamps), a snooker table with the reds racked and the colours on their spots, an espresso bar with brass stools. Guide places "Sport experts" and "Players' lounge"; one tour stop "Cric Secrets floor" between Central AI and Parking (Parking lost its beat time so the last stop still lands on the 198.8 s hit).
- The 25 experts (names from the master plan thread, Cric-Secrets company/roster.json, dept "experts") are in `AGENTS` with `floor: 'experts'` and a `sport` key, seated at their cubicles with ID cards; staff numbers continue after ainews in roster order. Nameplates show the sport over the expert's name (fixed a text-align carry-over when canvases redraw after fonts load).
- Phone fix found while checking: guide views are pushed back 1.4× on phones, so the floor's first view was moved in to stay inside the room.
- Checked headless (laptop night and sunset, phone night): helicopter from four sides and with the rotor spinning, cubicles, lounge, phone floor view. 0 page errors.

- **Live** on Hemi's "Put it live" (Dec 17, 12:41 PM ET).
