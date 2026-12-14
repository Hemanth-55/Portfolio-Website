# Session 2026-12-14 · Sports brand screens across the city, and the blinking tower fixed (live)

## The ask (Hemi)
At the start of the tour his tower is the only colourful building. Show real-world sports brands on screens across the city's buildings. His tower's screens blink: fix every glitch, test it, make it smooth and lasting.

## Why the tower blinked
The smart-glass screens sat 6 cm in front of the tower's facade. From the drone, hundreds of metres away, the depth buffer can't tell 6 cm apart, so the glass and the facade (whose own windows switch on and off at night) took turns winning each pixel. Fix: the glass now stands 60 cm off the facade (wider, so the corners still meet) and is drawn with a depth offset, so it always wins.

## Brand screens
- 24 sports brands as plain wordmarks in their usual colours (no logos): Nike, adidas, PUMA, Under Armour, New Balance, ASICS, Reebok, Gatorade, Wilson, Spalding, Rawlings, Mizuno, Converse, Yonex, Kookaburra, SS, Gray-Nicolls, Oakley, Lululemon, Fila, Champion, Umbro, Kappa, Babolat.
- One screen near the top of each Manhattan building taller than about 38 m, on the face that looks at our tower, sized to the building (up to 46 m wide). About 520 screens on desktop, 240 on phones.
- One 2048×1536 atlas drawn in the browser (no download) and one instanced draw call for every screen. Each screen changes brand every 7 s, all out of step, worked out on the graphics card.
- Brighter at night. Landmarks are left as they are.

## Tests
- All 24 scroll stops rendered headless: no errors (the one logged line is a Node warning about the test harness loading tamil-voice.js, not the page).
- The full tour ran through the drone opening, the all-hands and every office stop to the billboards with no errors.
- Drone view: about 4,000 draw calls at sunset with everything in view; resolution adapts on slower devices.
