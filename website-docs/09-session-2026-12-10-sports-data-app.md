# 09 · Session log: 10 Dec 2026, the Sports Agent Store becomes the Sports Data App

**Permanent link:** **https://hemi5.vercel.app** (the app stays at `/store/` so old links keep working)

**Built with:** Claude (Opus 5.5) in Claude Duet, working on branch `feat/sports-data-app`.

## The ask
Hemi changed the business idea: instead of selling AI agents, the platform is a **Sports Data App**, a marketplace where people **buy and sell trained sports machine learning models**. Cric Secrets' AI-agent team (led by Tamil CEO) trains the first models on free, open data, starting with cricket. Change the plan on the website and deploy it.

## The plan
1. Keep everything that already works (the page, the proof ladder, the real win model, the MCP connector).
2. Change what is being sold: every listing is now a **trained model** with a **model card**, not an agent.
3. Add the consultant framing in one short section: problem → fix → proof → what you get.
4. Rename the HQ department that packages products: **Agent Factory → Model Factory**.
5. Keep the connector backward compatible.
6. Preview first, production only on Hemi's yes.

## What changed

### Store page (`store/index.html`) → Sports Data App
| Before | After |
|---|---|
| Sports Agent Store | **Sports Data App** |
| "Agents for the big call" | "Trained models for the big call. The coach still makes it." |
| Sell your agent / builders | **Sell your model / sellers**: bring a trained model, write its model card, pass the proof check |
| Definition written | **Model card written** |
| Build this agent | **Train this model** |
| — | New **"Why a model marketplace"** section: the problem, the fix, the proof, what buyers get (planned) |
| — | New **"In the lab now"** line in the Cric Secrets shop: the Next-Batter Model is being rebuilt the Nate Silver way (simulate the rest of the chase, probabilities not picks, checked for calibration). Marked work in progress. |

Links like `#agent=cricket/next-batter` still open; new links use `#model=…`.

### Catalogue (`store/data/`)
- Listing names: "… Agent" → "… Model" (e.g. Next-Batter Model, Fourth-Down Decision Model). Ids unchanged, so links and the connector keep working.
- Model cards (`agents.json`): "the agent" → "the model" where it meant the product (kept "agent fees", which means a player's agent).
- Family text for Video Tagger and Department Ops now describes models.
- `studio.json` roster: Model Factory, Model Testing, Model Packager, App Curator, Seller Success.

### Cric Secrets MCP connector (`api/mcp.js`, v1.1.0)
| New tool | Replaces (still answers, unlisted) |
|---|---|
| `app_overview` | `store_overview` |
| `search_models` | `search_agents` |
| `get_model` (returns `modelCard`, `trainedBy`) | `get_agent` |

Responses keep the old `agents` field next to the new `models` field so older clients don't break.

### Portfolio (`index.html`) and HQ (`hq/index.html`)
- Cric Secrets section: the platform card now reads **Sports Data App → · 250 models · 25 sports · concept demo**; the live counts come from `app_overview`.
- Case study "next" step: rebuild the next-batter model the Nate Silver way, then list each tested model on the Sports Data App; new link to the app.
- HQ: "Agent Store" button → "Data App"; Agent Factory → Model Factory.

## Honesty rules kept
- Still a concept demo; planned prices only; nothing is sold.
- Only the two models that passed held-out tests are Verified. The Nate Silver rebuild is described as work in progress, with no new accuracy claims.

## Verification
See the session log in `notes/session-log.md` for the preview checks (connector calls, page load, console errors, desktop and phone).

## What's next
- The Cric-Secrets repo's export still writes agent wording; switch its exporter to model wording before the next re-export, or this page's names will revert.
- Build the Nate Silver next-batter model and move it up the proof ladder.
