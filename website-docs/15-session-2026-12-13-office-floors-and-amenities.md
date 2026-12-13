# Session 2026-12-13 · Office floors, scroll stops and amenities (branch feat/office-floors)

## The ask (Hemi)
Make the office easy to scroll through, with more camera angles and directions to the café, restrooms and car parking on different floors. Take out the ops room (its pixel-art style doesn't fit the New York look). Add realistic comforts for the team: a gym on its own floor, a separate smoking room on the rooftop, five-star hotel washrooms, a helipad next to the roof for VIPs, and motivational quotes on banners flown by hot-air balloons. Sembiyan designs, Tamil adds the sports touch. Staff wear wired earphones, wireless noise-cancelling earbuds and headphones.

## What changed (all in `hq/index.html` unless noted)
- **Scroll to explore:** 14 stops across four floors (Arrival, War room, Model Lab, Leadership suites, Café, Rest corner, Arcade, Game room, Helipad, Smoking lounge, Gym, Cricket net, Washrooms, Parking). Mouse wheel, arrow keys and Page Up/Down step through them; a floor guide on the right shows the floor list, where you are and directions ("Take the lift down one floor…"). Zoom is off so a scroll never fights the camera. A floor change cuts; a stop on the same floor glides.
- **Gym floor (59):** treadmills and bikes facing the window, squat racks, bench, dumbbells, heavy bag, yoga mats, mirror wall, and Tamil's touch: a cricket net with turf, bowling machine and stumps, plus "TRAIN LIKE IT'S THE FINAL OVER." on the glass.
- **Spa washrooms (gym floor):** marble, walnut vanity, vessel basins, brass taps, backlit round mirrors, walnut stalls, orchid.
- **Parking (P1):** painted bays, driving lane, columns, unbranded cars, EV chargers, the founder's bay, ramp, exit sign, lift.
- **Sky terrace (roof):** helipad with lit edge and a parked unbranded helicopter, windsock, and a separate glass smoking lounge with leather chairs and an extractor, apart from the work floors.
- **Hot-air balloons:** five balloons drift over the city with banners: "Every ball is a decision." (Cric Secrets), "Athlete first. Always." (Hemi), "Hard work beats talent when talent doesn't work hard." (Tim Notke), "You miss 100% of the shots you don't take." (Wayne Gretzky), "Learn it. Build it." (Tamil).
- **Earphones:** every third person wears wireless buds, over-ear noise-cancelling headphones or wired buds.
- **Ops floor removed:** the Ops button and the pixel transition are gone from the HQ; the portfolio no longer links to `/hq/office/` (`index.html`). The old files stay in the repo, unlinked.
- Mirrors, brass and chrome use low metalness, because the scene has no reflection map and fully metallic surfaces render black.

## Checks
- Headless harness: each stop rendered at 1280×800 (sunset), the helipad at 390×844 (night), and the full tour run. 0 new errors (the one shader message is the glass material on WebGL1). Fixed after the first look: black washroom mirrors, near-black cars, dim parking.

## Shipped
- Hemi said "Put it live" (13 Dec, 4:16 AM ET); main fast-forwarded to 73903cc, production dpl_5pQb8SEwViFBuPx6ZJ7pyojGpU8e READY on hemi5.vercel.app, live HTML checked.
