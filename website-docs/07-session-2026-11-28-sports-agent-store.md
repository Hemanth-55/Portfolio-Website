# 07 · Session log: 28 Nov 2026, the Sports Agent Store

**Branch:** `feat/store` (from `main`) · **Built with:** Claude (Opus 5.5) in the Claude app, acting as Tamil CEO of Cric Secrets, with Cric Secrets' own agents working in parallel.
The music branch (`feat/music`) was parked on Hemi's request.

## The ask

Hemi shared his investor deck, *Cric Secrets → The Sports Agent Store* (26 slides), and asked to:
1. Start building agents inside Cric Secrets for the **Sports Agent Store**: an app-store-like platform where people buy and sell sports AI agents. Cricket first, then every sport in the deck's list.
2. Give **Tamil CEO** authority to run the company, create agents and put them in the store.
3. Connect Cric Secrets and the store **legally**, with a **revenue** model, and make Cric Secrets big in **India** for cricket.
4. Show the company on his website as it grows. The store should look like an **Apple Store**: builders open their own store inside it; Cric Secrets shows its office inside the store; visitors can interact and buy or sell. Cric Secrets' office runs separately for cricket.
5. Use the 250-agent list from another chat.

## What was built

### In the Cric Secrets repo (private)
| Piece | Where |
|---|---|
| Tamil CEO agent with delegated authority, plus 5 new departments | `.claude/agents/`: tamil-ceo, agent-forge, proof-lab, store-curator, builder-success, india-growth |
| Store charter: status ladder (planned → building → beta → verified), Verification Policy, the deck's phase gates | `store/charter.md` |
| Launch catalogue: 250 agents, 25 sport groups, 8 families, 75 Wave 1, 13 first-shelf | `store/catalog/spec.py` → `catalog.json` |
| 8 family templates and 13 first-shelf agent definitions | `store/families/`, `store/agents/` |
| Proof files for Verified agents | `store/proof/` |
| Legal structure, marketplace terms (draft), revenue model, India cricket plan | `store/business/` |
| Builder guide | `store/builders/guide.md` |
| Export to the website | `store/export_site.py` |

**The 250 list:** the list from the other chat wasn't reachable (not in any repo, not on the Mac). It was rebuilt from the deck's own structure:
- 25 groups × 10 agents
- 8 families
- 3 Wave 1 agents per group = 75
- 13 built by Cric Secrets

### On the website: `/store/`
- **Entrance.** A glass cube on a sunset plaza, the store's mark glowing inside. "Step inside" walks the camera through the glass into a bright Apple-Store floor. Skip and Esc work; reduced motion goes straight in.
- **Floor.**
  - Search and filters (sport, status) across all 250.
  - "The first shelf" product rail.
  - The **Cric Secrets** bay: the store in the store, dark sunset, with links to the cricket office (pixel ops floor) and the 3D HQ.
  - **25 wooden tables**, one per sport, with the agents shown as devices; built ones are lit.
  - The 8 families, "Today at the Store" sessions, "How the store works".
- **Product pages.**
  - Status badge, honest proof, planned price (₹ for cricket, $ elsewhere), sections from each agent's definition.
  - **Try it:** the Chase Win Probability agent runs the **real model** (a 72,000-cell grid exported from Cric Secrets). The Next-Batter demo pairs the real live chance with illustrative batter options, labelled as illustrative.
- **Bag.** Add agents; the "checkout" opens a pilot-interest email to Hemi. No payments.
- **Sell your agent (builder studio).**
  1. Pick a family template, sport, level and name.
  2. Brand your **own store in the store** (name and colour).
  3. Set the price and number of teams, and see the split: 85% to you, 15% to the store.
  - "Build this agent" on any planned listing pre-fills the studio.
- Linked from the main site's Cric Secrets HQ section and from the 3D HQ header.

## How the work was split (Tamil CEO running the company)
- **Finance & Legal Ops** (parallel): legal structure, marketplace terms, payments and tax, revenue model. All sourced.
- **Research Analyst / India Growth** (parallel): India market map, competitors, BCCI and DPDP rules, 90-day Tamil Nadu plan.
- **Agent Forge** (parallel): family templates and the 13 agent definitions, flagging licence risks.
- **Proof Lab** (Claude): proof files, and demoted Market Value to Beta.
- **Red Team:** reviewed the public page before the preview.

## Problems and fixes
| Problem | Fix |
|---|---|
| Phone layout zoomed out: the nav was wider than the screen | Second, swipeable nav row under 760 px |
| "Try the win model" showed as a blank white pill | Buttons styled `.pbtn` get no default background |
| Store logo pixelated during the walk-in zoom | Logo fades out as the camera passes through the glass |
| Next-over table all 0% at the default 20 off 6 (it was the last over) | Default changed to 30 off 18 |
| "If the next over is a a wicket" | Rows rewritten as full phrases |
| Sport-table agent devices overlapped the region label | Taller tables |
| Market Value listed as Verified without a re-runnable test | Demoted to Beta, with the reason shown |
| Opposition Scout promised scoring zones that Cricsheet doesn't record | Job line changed; zones need the team's own data |
| Duplicate "Recruiting Board" in some NCAA groups | A second set of distinct agents fills each group |

### Red Team round (before the preview)
The Red Team's verdict was **FIX FIRST**, with 15 issues. All were fixed before the preview link went out:
- **Claims:** "AI agents that win games" became "Agents for the big call. The coach still makes it." Claims of "proof on every listing" and "outside builders" were removed.
- **Next-Batter demo:** the illustrative batter numbers now fit the real 9% chase chance. The investor-deck mention was removed.
- **Proof text:**
  - Chase model: now dated, with its calibration miss stated.
  - Next-Batter: the +1.9 points is labelled as the model's own view.
  - Recruitment Forecaster: shown as "verified with conditions".
- **Not for sale yet:**
  - Recruitment Forecaster: data licence and a later-season re-test needed.
  - Market Value: a team project, so teammates must consent.
  - Batting Technique: the AGPL licence on YOLO, and the footage is for research only.
- **Health wording:** jobs now say "against limits your medical staff set". "Injury Risk Watch" became "Load Watch". The studio now notes that guardian consent is needed for under-18s.
- **Match-day rules:** a "never to the dugout, not for betting or fantasy" note on cricket game-day agents and in the footer.
- **Affiliations:** the NCAA/BCCI/ICC non-affiliation line and the full Cricsheet licence credit.
- **Money:** 85% of net (after payment fees) labelled "planned", the calculator labelled as illustrative, and pilots marked free.
- **Public scrub:** `export_site.py` now strips repo paths, tuning values, internal role names, to-dos, sales notes and vendor lists from the agent definitions before they reach the website.
- **Share image** fixed to point at the live domain.

## Verification
- Playwright on desktop (1440×900) and iPhone 13, through the whole journey:
  - entrance and walk-in
  - every section
  - the Chase Win Probability try-it (30 off 18, 5 wickets left = 66%; values come from the real model grid)
  - add to bag, then a sport table, then a planned agent's "Build this agent" pre-fill, then the bag
- **0 console errors, no sideways overflow** on both sizes.
- Catalogue checks: 250 agents, 25 groups, 75 Wave 1, 13 first shelf, no duplicate ids or names in a group.

## Decisions waiting for Hemi
1. Are payment fees taken before the 85/15 split? (Finance recommends yes.)
2. OK to approach Dindigul Dragons first for an India pilot (drafts only until he says yes)?
3. Tamil + English at launch, Hindi after?
4. CricHeroes partnership: now or after the pilots?
5. A lawyer to check the "Cric Secrets" name: "Secrets" may read badly under cricket's anti-corruption rules.
6. Before forming a company or earning: check with the school's international student office or an immigration attorney.

## Files changed (website)
- `store/index.html` (new), `store/data/catalog.json`, `store/data/agents.json`, `store/data/wp-grid.txt` (exported)
- `index.html`: link card in the Cric Secrets HQ section
- `hq/index.html`: "Agent Store" button in the header
