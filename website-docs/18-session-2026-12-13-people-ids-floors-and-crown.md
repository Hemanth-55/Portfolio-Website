# Session 2026-12-13 · People, ID cards, human camera, new floors and the Tamil.ai crown (branch feat/office-floors)

## The ask (Hemi)
A more realistic office: everyone with their own face, height, build, hair and beard, in suits like a consulting firm; ID cards for every employee that open on click and give access to facilities; department name boards over the desks; a camera that sees like a person and never looks through walls; a much bigger Cric Secrets sign and a Tamil.ai emblem on top of the tower; a news screen for AI × sports × data and a social screen with his photo; pool, spa and lounges; a floor and team per sport; a stadium ticketing and fan engagement department. Live on his yes ("Make all this and put it live").

## People (Sembiyan)
- Every person has a look from their id: skin, suit, shirt, tie, hair style and colour, beard or moustache, glasses, height and build. Faces have eyes, brows, nose and lips.
- Everyone wears a lanyard with a badge and a pocket square. Hemi's look follows his avatar; Tamil wears a black suit with a gold tie.

## ID cards
- Click anyone (desk, gym, pool, sport floors) to open their card: drawn portrait, name, role, department, level, the facilities their card opens, and their job.
- Agents who work on another floor take you to that floor and open their card.

## Department boards
- A small two-sided name board hangs over each department's desks, in the department colour.

## Camera (Sembiyan + Raman)
- Indoors the eye stays inside the room, between 1.1 m and just under the ceiling.
- On every floor a ray from what you look at back to the camera stops at the first wall, column or glass pane, so the view never passes through one. Above the open office roof the overview is kept.

## Tower
- Roof sign: 52 m wide on both north and south faces.
- The crown: a 30 m lattice mast with an original "T" emblem in a gold ring, a halo and a red aircraft beacon that glow at night, and a TAMIL.AI plate. Inspired by a stylish tower emblem, drawn fresh.

## Screens
- News wall (20 m, east glass): five real AI × sports × data headlines from 8 to 11 Dec, from hq/data/news.json; one is highlighted every 6 s.
- Social wall (centre): Hemi's photo, his accounts, the social team's numbers and insights from hq/data/social.json. Numbers stay empty until the social team reads real ones; until then it shows the Reels pipeline.

## New floors
- 58 Pool & spa: 25 m lap pool, hot tub, sauna, treatment rooms, lounge bar.
- 57 Arangam · Stadium & Fan Lab: a 1:60 stadium model on a walnut table, five wall screens, and the seven Arangam agents at their desks.
- 56 Basketball, 55 Football, 54 US leagues (baseball, American football, hockey): each with a court or pitch, its lead and open seats for the team.
- New scroll stops for each, and the floor guide lists them.

## Checks
- Headless render of every new floor, the crown and sign at night, the screens and 48 portraits.
- ID card layout checked in a real browser at 1280×760 and 500×844.
- Found and fixed a stray comma in the agent list that stopped the page from loading; full tour run clean except the known WebGL1 glass warning.

## Follow-ups from the other teams (same day)
- ID numbers now match the agent-reports team: CS-001 Hemi, CS-002 Tamil, and so on in company/roster.json order; Arangam is CS-048 to CS-054. New hires join the end.
- Social wall says "NOT CONNECTED YET" where a follower count would go, until the social team has real numbers.
- The Stadium & Fan Lab stop links to Seat Explorer 3D (/arena/).
