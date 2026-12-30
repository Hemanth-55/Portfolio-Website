# 31 · Cric Secrets AI engineering dashboard and its rooftop screen (30 Dec 2026, live 5:26 PM ET on Hemi's yes)

## The ask
Hemi (30 Dec 2026): show the AI engineer path behind Cric Secrets. Make every agent's backend follow AI engineering practice, then build a Cric Secrets dashboard, like the Vagupparai learning dashboard, shown on one of the rooftop screens, with everything we do: the techniques behind the ML models and behind running the agents.

## What was built
- **Backend (private Cric-Secrets repo, `company/engine/`):** agent contracts for every agent (lanes, data scope, tools, guardrails, eval suites, budget), one LLM gateway (contract and lane check, privacy gate, per-agent budget, scrubbing, cache, output review, traces), guardrails, hybrid retrieval (BM25 + character n-gram vectors, reciprocal rank fusion, optional Ollama embeddings), a task router, an offline eval harness and `export_dashboard.py`, which writes the public data file. The daily relay (`company/autopilot/run.py`) now runs every agent through the gateway.
- **`hq/engine/`:** the dashboard page, in Vagupparai's design language with its own blue palette. Tabs: Overview (stats, status bar, an 8-step pipeline you can tap, the not-yet list), Techniques (25 cards, each with plain words, how it works and proof), Agents (search and team filters, every agent's contract), Models (Brier against the baseline), Evals (retrieval, routing, guardrail suites).
- **`hq/engine/data.json`:** made by `python -m company.engine.export_dashboard <path>` in Cric-Secrets. Never edited by hand.
- **Rooftop screen (`hq/index.html`, `buildEngineScreen`):** a free-standing two-sided LED screen on the east deck beside Vagupparai, facing the city and the deck. It draws dashes first, then the live numbers from `data.json`. Touch it to open `/hq/engine/`. Floor-guide place and a tour stop after Vagupparai.

## Honesty and privacy rules applied
- Status labels: tested (built and measured), live, built (not run live yet), waiting (blocked on GitHub Actions billing).
- Patent-safe: technique names and scores only, no settings or inner methods.
- No private material: the founder priority, security notes and personal tools stay out of the public file.

## Checks
- Dashboard page: rendered on a 500 px phone width and a 1280 px desktop width in a headless browser on the Vercel preview, all five tabs, no load errors.
- 3D screen: JavaScript syntax checked; the cloud browser here has no WebGL (the live HQ shows its fallback there too), so the 3D view needs a look on a real phone and laptop before it goes live.
- Cric-Secrets: 15 engine tests pass (including the full relay end to end with a stand-in model); offline evals pass.

## Tools and skills
Python (pytest, no new packages), Vercel MCP for the preview and share link, headless browser for the page.
