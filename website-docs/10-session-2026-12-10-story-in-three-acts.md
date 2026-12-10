# 10 · Session log: 10 Dec 2026, the site becomes a story in three acts

**Permanent link:** **https://hemi5.vercel.app** (goes live only after Hemi says yes to the preview)

**Built with:** Claude (Opus 5.5) in Claude Duet, on branch `feat/story-acts`.

## The ask
Change the whole website's content to the work Hemi is doing now (Cric Secrets and "the whole kingdom idea"), but professionally. Tell the story from cricket to the product like a film, thinking like Christopher Nolan (not an Interstellar look). Still open on "athlete turned analyst", keep the colours and the entrance, then move into education, experience, projects and skills connected to the story, like a résumé. Remove the random motion in the background.

## The idea: three borrowed film techniques
1. **Cold open.** Start at the climax, then rewind (Memento, Oppenheimer). The page opens on the question Cric Secrets answers: *20 off 6, a wicket falls, who walks out next?* Then "Rewind · Chennai, years earlier".
2. **Three acts named after The Prestige.** *The Pledge* shows something ordinary (an athlete), *The Turn* makes it do something unexpected (the athlete becomes an analyst), *The Prestige* is the payoff (the company).
3. **The loop closes.** Act III comes back to the same final over, and this time the call has evidence: the next-batter engine's v1 back-test numbers.
Place cards (Chennai · 2017 →, The nets, 13.08° N → 42.36° N, Boston · now) work like the location titles in Nolan's films.

## Order of the page
Hero (unchanged) → Cold open → Act I The Pledge (the athlete) → Film room → Act II The Turn (the question) → The shot → The move to Boston → From the crease to the data → Act III The Prestige (the build: model, factory, market, audience) → Back to the final over → Cric Secrets HQ → The record → Education → Experience → Projects → Lab → Skills → Epilogue / contact.

## What changed in `index.html`
- `CONTENT.open`, `CONTENT.story` (now acts), `CONTENT.build` and `CONTENT.answer` hold all the new words.
- Experience: **Founder · Cric Secrets** added; Education is its own scene, listed first. Every entry and every project carries an `act` tag shown as "Act II · The Turn".
- Numbers from the next-batter engine are always labeled **v1 back-test**.
- **Removed:** the particle universe (the morphing shapes behind the text), the Interests scene and the "How this site works" engine scene. Hemi said the background motion made no sense.
- **Added: act light.** `#sky` holds five soft gradient layers; each scene names a tone (`open`, `dusk`, `night`, `dawn`, `record`) and the sky cross-fades as you scroll. The bottom-right readout now says which act and place you're in.
- Act navigator (bottom left) shows Cold open · I · II · III. Phone dock: Home, Story, Company, Record, Contact.
- Recruiter view lists Education before Experience and mentions Cric Secrets; the quick brief has a "Building" line.

## Skills and tools
apple-motion / apple-look principles (calm motion, clear hierarchy), Python scripts for exact text edits, Node `--check` for syntax, a jsdom run to catch runtime errors, the Vercel preview checked in a browser.

## How to edit later
Change words in `CONTENT.open`, `CONTENT.story`, `CONTENT.build`, `CONTENT.answer`. Change a scene's light with its `tone` attribute in the `scene(...)` call.
