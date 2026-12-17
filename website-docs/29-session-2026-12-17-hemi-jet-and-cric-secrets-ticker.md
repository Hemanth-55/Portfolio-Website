# 29 · Dec 17, 2026: Hemi's jet on the helipad, CRIC SECRETS running across the photo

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
