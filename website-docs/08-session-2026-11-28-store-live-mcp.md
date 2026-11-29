# 08 · Session log: 28 Nov 2026, the store goes live with a custom MCP connector

**Permanent link:** **https://hemi5.vercel.app**
- Sports Agent Store: https://hemi5.vercel.app/store/
- MCP connector endpoint: https://hemi5.vercel.app/api/mcp

**Built with:** Claude (Opus 5.5) in the Claude app, as Tamil CEO of Cric Secrets.

## The ask
1. Merge the Sports Agent Store into the live site and give one permanent link, named "hemi.com".
2. Say subtly that the store is a mock / concept demo of what Hemi is building. Mention it once; don't push it.
3. Make the store easier for a first-time visitor to understand.
4. Connect the store to the website through a **custom MCP connector** for Cric Secrets and the store, and show that connection on the site.
5. Make the store follow the website's theme and colour palette.
6. Confirmed by Hemi: the computer-vision project is his own batting analysis, built with Claude.
7. Save the link in the Website Docs folder on the Desktop.

## The link: why hemi5.vercel.app
| Option | Result |
|---|---|
| hemi.com | Already registered by someone else; not for sale through Vercel. |
| hemi.vercel.app | Already taken by another Vercel account. |
| **hemi5.vercel.app** | **Already owned by this project. Free, permanent, 5 is Hemi's jersey number.** |

It stays the same until Hemi changes it. Later, after funding, a bought domain can be added in Vercel, and hemi5.vercel.app can redirect to it, so old links keep working. The old address hemanthkumargopi.vercel.app still works too. The site's canonical and share links now point to hemi5.vercel.app.

## What was built

### 1. The Cric Secrets MCP connector (`api/mcp.js`)
- **What it is:** a custom Model Context Protocol server, the open standard AI assistants use to talk to tools.
- **Where it runs:** as a free Vercel serverless function on the same project.
- **How it works:**
  - Streamable HTTP transport, stateless, answering JSON-RPC requests.
  - Read-only, public data only: no keys, no sign-in, no personal data.
  - Its data files are bundled with the function (`vercel.json` → `includeFiles`).
- **Tools it serves:**

| Tool | What it does |
|---|---|
| `store_overview` | Agent counts, sports, families, status ladder, the planned 85/15 split |
| `search_agents` | Search by words, sport, family or status |
| `get_agent` | One agent's listing, proof and public definition |
| `chase_win_probability` | The real, verified T20 chase model (AUC 0.915 on 2,451 unseen chases) |
| `company_overview` | What Cric Secrets is, its stages, how its AI-agent team works |
| `get_catalog` | The whole public catalogue; used by the store page |

- **How the website uses it:**
  - **The store page loads its catalogue through the connector.** The win-probability try-it gets its headline number from `chase_win_probability`. A small pill reads "Live via Cric Secrets MCP". If the connector can't be reached, the page falls back to its static copy and says so.
  - **The main site's Cric Secrets section** has a new "Custom MCP connector" card. Its live line ("● Live · 80 agents in work, served over MCP") and the store card's agent count both come from the connector.
- **Use it in Claude:** Settings → Connectors → Add custom connector → `https://hemi5.vercel.app/api/mcp`.

### 2. The store in the website's theme
- The colours now match the portfolio:
  - void `#12060F` and plum `#1E0A1A` / `#2A0F24`
  - sunset pink `#FF3D7F`, teal `#2EC4B6` and amber `#FFC857`
  - text `#FFF3EA` / `#E6C3C0` / `#C99AA6`
- The fonts now match the portfolio: Unbounded (display), Manrope (body) and JetBrains Mono.
- The light Apple-floor surfaces became dark plum cards, and the status badges were recoloured to the palette (Verified teal, Beta amber, Building coral).

### 3. Easier to understand
- A three-step guide under the hero:
  1. Pick your sport.
  2. Check the proof.
  3. Try it, or build your own.
- A new "Connected by MCP" section that explains the connector in plain English, with a diagram (this website → Cric Secrets MCP → catalogue · win model · company), the endpoint and a copy button.

### 4. Subtle concept-demo note
- One quiet line at the top: "A concept demo of what Hemi is building. ← Hemi's portfolio". The entrance says "concept demo" once.
- The listings still say "planned" next to prices, because they aren't for sale.

### 5. Computer vision
Batting Technique CV is now described as "Hemi's own batting-analysis project, built with Claude". It stays Beta and not for sale until the AGPL licence question on its pose model is settled.

## Problems and fixes
| Problem | Fix |
|---|---|
| hemi.com and hemi.vercel.app were taken | Used the project's own hemi5.vercel.app as the permanent link |
| A function fetching its own site fails on protected preview deployments | Data files bundled into the function; the public site is only a fallback |
| The page's JavaScript runs inside a closure, so tests couldn't call it | Tests click the real tiles instead |
| Test screenshots were saved into the website folder | Moved out before committing; nothing stray was committed |

## Verification
- **Connector, tested directly:**
  - `initialize`, `tools/list` and every tool were called.
  - 30 off 18 with 5 wickets left gives 66%, the same as the website.
  - An unknown agent id returns a clear error.
  - Notifications return nothing, as the protocol expects.
- **Store, tested with Playwright through the connector** on desktop 1440×900 and iPhone 13:
  - "Live via Cric Secrets MCP · connected" appears.
  - The catalogue loaded through `get_catalog`.
  - The try-it answer came from the connector.
  - The full journey passed: entrance, every section, the try-it, the bag, Build this agent.
  - 0 errors and no sideways overflow.
- **Main site:** the connector cards fill in live on desktop and phone, with 0 console errors.
- **After deploy:** the live site was checked on hemi5.vercel.app (see the session log).

## Files changed
- `api/mcp.js` (new): the MCP connector
- `vercel.json` (new): bundles the store data with the function
- `store/index.html`: theme, three-step guide, MCP section and client, concept-demo line, canonical link
- `store/data/*`: re-exported (80 definitions, CV wording)
- `index.html`: MCP connector card, live counts over MCP, canonical links to hemi5.vercel.app
- `hq/index.html`: share image on hemi5.vercel.app
