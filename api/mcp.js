// Cric Secrets MCP connector: a custom, read-only Model Context Protocol server.
// Endpoint: https://hemi5.vercel.app/api/mcp  (Streamable HTTP, stateless, JSON responses)
// Serves only public data that the website already shows: the Sports Agent Store catalogue,
// public agent definitions, the Cric Secrets company overview and the chase win-probability model.
// No keys, no writes, no personal data. Add it in Claude as a custom connector with the URL above.

const PROTOCOL = '2025-06-18';
const SERVER = { name: 'cric-secrets', title: 'Cric Secrets · Sports Agent Store', version: '1.0.0' };
const NOTE = 'Concept demo: the Sports Agent Store is a preview of what Hemi is building. Planned prices only; nothing is sold.';

const COMPANY = {
  name: 'Cric Secrets',
  what: 'A cricket decision-intelligence company run as a team of AI agents, founded by Hemanth Kumar Gopi (Hemi), a professional cricketer and MS Business Analytics student.',
  mission: 'Help as many athletes and coaches as possible make better calls, with honest, tested numbers.',
  stages: ['Cric Secrets: cricket decision agents, India first (Tamil Nadu)', 'Sports Agent Store: a marketplace where teams find tested sports AI agents and builders sell their own', 'Sports Agent OS: the operating layer that runs a team\'s agents together'],
  howItWorks: 'Tamil (an AI CEO) runs 42 AI employees named for Tamil kings, poets and legends: the Model Lab (Rajaraja Chola I) builds and tests machine learning models, the Agent Factory (Murugan) turns them into store agents, Kannagi (Proof Lab) tests everything on held-out data, Nakkeerar (Red Team) attacks every claim. Hemi approves money, contracts, outreach and every post. Use team_roster for everyone.',
  honesty: 'Every accuracy claim comes from a held-out test against a simple baseline. Only agents that pass are marked Verified.',
  links: { website: 'https://hemi5.vercel.app', store: 'https://hemi5.vercel.app/store/', hq: 'https://hemi5.vercel.app/hq/' },
};

const TOOLS = [
  { name: 'team_roster', title: 'Team roster',
    description: 'All 43 people at Cric Secrets (1 human founder, 42 AI employees named for Tamil kings, poets and legends): name, role, department, the decision each owns and who they are named after.',
    inputSchema: { type: 'object', additionalProperties: false, properties: {
      department: { type: 'string', description: 'Optional filter, e.g. "Model Lab", "Agent Factory", "Social Media".' } } } },
  { name: 'reel_plan', title: 'Tamil Studio Reel plan',
    description: 'The 50-Reel education series on data, AI and sport: number, arc, title, the one sourced fact, the visual and the employee it sets up.',
    inputSchema: { type: 'object', additionalProperties: false, properties: {
      arc: { type: 'string', description: 'Optional filter by arc words, e.g. "Moneyball", "tracking", "agents", "LA 2028".' } } } },
  { name: 'reel_script', title: 'Reel script',
    description: 'The narration script for one Reel (lines to read, on-screen text, caption, sources) so a presenter or avatar can record it. Returns the plan entry when the full script is not written yet.',
    inputSchema: { type: 'object', additionalProperties: false, required: ['n'], properties: {
      n: { type: 'integer', minimum: 1, maximum: 50, description: 'Reel number, 1 to 50.' } } } },
  { name: 'store_overview', title: 'Store overview',
    description: 'Counts and structure of the Sports Agent Store: agents, sports, families, statuses, and how the store works.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'search_agents', title: 'Search agents',
    description: 'Search the store catalogue by text, sport group, family or status. Returns short listings.',
    inputSchema: { type: 'object', additionalProperties: false, properties: {
      query: { type: 'string', description: 'Words to match in the name or job, e.g. "scout" or "workload".' },
      sport: { type: 'string', description: 'Sport group id, e.g. cricket, soccer, basketball.' },
      family: { type: 'string', description: 'Family id: decide, scout, recruit, ready, video, develop, fans, ops.' },
      status: { type: 'string', enum: ['verified', 'beta', 'building', 'planned'] },
      limit: { type: 'integer', minimum: 1, maximum: 50, default: 10 } } } },
  { name: 'get_agent', title: 'Get agent',
    description: 'Full public listing for one agent: job, status, proof, price (planned) and its public definition when written.',
    inputSchema: { type: 'object', additionalProperties: false, required: ['id'], properties: {
      id: { type: 'string', description: 'Agent id, e.g. cricket/chase-win-probability.' } } } },
  { name: 'chase_win_probability', title: 'Chase win probability',
    description: 'Real model output: the chance a T20 chasing team wins from runs needed, balls left and wickets left. Verified on 2,451 held-out chases (AUC 0.915). Men\'s T20 scoreboard only.',
    inputSchema: { type: 'object', additionalProperties: false, required: ['runs_needed', 'balls_left', 'wickets_left'], properties: {
      runs_needed: { type: 'integer', minimum: 0, maximum: 300 },
      balls_left: { type: 'integer', minimum: 0, maximum: 120 },
      wickets_left: { type: 'integer', minimum: 0, maximum: 10 } } } },
  { name: 'company_overview', title: 'Cric Secrets overview',
    description: 'What Cric Secrets is, its mission, stages, how its AI-agent team works and its honesty rules.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'get_catalog', title: 'Full catalogue',
    description: 'The whole public catalogue (families, groups, agents) and public agent definitions. Used by the website to load the store.',
    inputSchema: { type: 'object', additionalProperties: false, properties: {
      definitions: { type: 'boolean', default: false, description: 'Include public agent definitions too.' } } } },
];

let cache = null;
async function data(origin) {
  if (cache && Date.now() - cache.t < 5 * 60e3) return cache;
  // Files are bundled with the function (vercel.json includeFiles); fall back to the public site.
  const fs = require('fs'), path = require('path');
  const local = p => { const f = path.join(process.cwd(), p); return fs.promises.readFile(f, 'utf8').then(t => ({ ok: true, json: async () => JSON.parse(t), text: async () => t })); };
  const get = p => local(p).catch(() => fetch(origin + p).then(r => { if (!r.ok) throw new Error(p + ' ' + r.status); return r; }));
  const [cat, defs, grid, studio] = await Promise.all([
    get('/store/data/catalog.json').then(r => r.json()),
    get('/store/data/agents.json').then(r => r.json()).catch(() => ({})),
    get('/store/data/wp-grid.txt').then(r => r.text()),
    get('/store/data/studio.json').then(r => r.json()).catch(() => ({ reels: [], team: [] })),
  ]);
  cache = { t: Date.now(), cat, defs, studio, grid: Buffer.from(grid.trim(), 'base64') };
  return cache;
}

const short = a => ({ id: a.id, name: a.name, sport: a.groupName, family: a.familyName, job: a.job, status: a.status,
  forSale: a.forSale !== false, plannedPrice: a.priceINR ? `₹${a.priceINR}/team/month` : `$${a.priceUSD}/team/month` });

function winProb(grid, r, b, w) {
  if (r <= 0) return 100;
  if (w <= 0 || b <= 0) return 0;
  r = Math.min(r, 120); b = Math.min(b, 60);
  return grid[((r - 1) * 60 + (b - 1)) * 10 + (w - 1)];
}

async function callTool(name, args, origin) {
  const d = await data(origin);
  const A = d.cat.agents;
  switch (name) {
    case 'store_overview': {
      const s = d.cat.summary;
      return { note: NOTE, agents: s.agents, sportGroups: s.groups, families: Object.entries(d.cat.families).map(([id, f]) => ({ id, name: f.name, job: f.job })),
        byStatus: s.byStatus, firstShelfByCricSecrets: s.firstShelf,
        statusLadder: 'planned → building → beta → verified (Verified only after a held-out test beats or matches a simple baseline)',
        plannedSplit: 'Builders keep 85% of net sales; the store keeps 15% (planned).' };
    }
    case 'search_agents': {
      const q = (args.query || '').toLowerCase().trim();
      const hit = A.filter(a => (!args.sport || a.group === args.sport) && (!args.family || a.family === args.family) && (!args.status || a.status === args.status)
        && (!q || (a.name + ' ' + a.job + ' ' + a.groupName).toLowerCase().includes(q)));
      const rank = { verified: 0, beta: 1, building: 2, planned: 3 };
      hit.sort((x, y) => rank[x.status] - rank[y.status]);
      return { note: NOTE, total: hit.length, agents: hit.slice(0, Math.min(args.limit || 10, 50)).map(short) };
    }
    case 'get_agent': {
      const a = A.find(x => x.id === args.id);
      if (!a) throw Object.assign(new Error(`No agent with id "${args.id}". Use search_agents to find ids.`), { tool: true });
      return { note: NOTE, ...short(a), proof: a.proof || 'Not tested yet.', builder: a.builder, notForSaleReason: a.notForSaleReason || undefined, definition: d.defs[a.id] || null };
    }
    case 'chase_win_probability': {
      const { runs_needed: r, balls_left: b, wickets_left: w } = args;
      if (![r, b, w].every(Number.isInteger)) throw Object.assign(new Error('runs_needed, balls_left and wickets_left must be whole numbers.'), { tool: true });
      const p = winProb(d.grid, r, b, w);
      return { winProbabilityPercent: p, situation: `${r} needed off ${b} balls, ${w} wickets left`,
        model: 'Cric Secrets chase model, verified 28 Nov 2026: AUC 0.915 on 2,451 held-out T20 chases from 2024 on, level with a logistic baseline (0.914). It slightly under-rates chasers since 2024.',
        limits: 'Scoreboard only (no players, pitch or venue). Capped at 120 runs and 60 balls. Not for betting.' };
    }
    case 'company_overview': return COMPANY;
    case 'team_roster': {
      const q = (args.department || '').toLowerCase();
      const team = d.studio.team.filter(p => !q || p.department.toLowerCase().includes(q));
      return { count: team.length, team };
    }
    case 'reel_plan': {
      const q = (args.arc || '').toLowerCase();
      const reels = d.studio.reels.filter(r => !q || r.arc.toLowerCase().includes(q)).map(({ script, ...r }) => ({ ...r, scripted: !!script }));
      return { series: d.studio.series, count: reels.length, reels, rules: 'One sourced fact per Reel; no film clips; Hemi posts.' };
    }
    case 'reel_script': {
      const r = d.studio.reels.find(x => x.n === Number(args.n));
      if (!r) throw new Error('No Reel with that number (1 to 50).');
      return r.script ? r : { ...r, note: 'Full script not written yet; here is the plan entry.' };
    }
    case 'get_catalog': return args.definitions ? { catalog: d.cat, definitions: d.defs } : { catalog: d.cat };
    default: throw Object.assign(new Error(`Unknown tool: ${name}`), { code: -32602 });
  }
}

async function handle(msg, origin) {
  const { id, method, params = {} } = msg || {};
  const ok = result => ({ jsonrpc: '2.0', id, result });
  const err = (code, message) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });
  if (!msg || msg.jsonrpc !== '2.0' || typeof method !== 'string') return err(-32600, 'Invalid request');
  if (id === undefined) return null; // notification (e.g. notifications/initialized)
  switch (method) {
    case 'initialize':
      return ok({ protocolVersion: params.protocolVersion === '2025-03-26' ? '2025-03-26' : PROTOCOL, capabilities: { tools: { listChanged: false } }, serverInfo: SERVER,
        instructions: 'Read-only, public data from Cric Secrets and the Sports Agent Store (a concept demo). Use search_agents to find agents, get_agent for details, chase_win_probability for the verified T20 chase model.' });
    case 'ping': return ok({});
    case 'tools/list': return ok({ tools: TOOLS });
    case 'tools/call': {
      if (!TOOLS.some(t => t.name === params.name)) return err(-32602, `Unknown tool: ${params.name}`);
      try {
        const out = await callTool(params.name, params.arguments || {}, origin);
        return ok({ content: [{ type: 'text', text: JSON.stringify(out) }], structuredContent: out });
      } catch (e) {
        if (e.tool) return ok({ content: [{ type: 'text', text: e.message }], isError: true });
        return err(-32603, 'Server error: ' + e.message);
      }
    }
    case 'resources/list': return ok({ resources: [] });
    case 'prompts/list': return ok({ prompts: [] });
    default: return err(-32601, `Method not found: ${method}`);
  }
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Authorization');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method === 'GET') {
    // No server-initiated stream in this stateless server; a browser visit gets a short description.
    if ((req.headers.accept || '').includes('text/event-stream')) return res.status(405).setHeader('Allow', 'POST').end();
    return res.status(200).json({ ...SERVER, protocol: PROTOCOL, transport: 'streamable-http (stateless, POST JSON-RPC)', endpoint: 'https://hemi5.vercel.app/api/mcp', tools: TOOLS.map(t => t.name), note: NOTE });
  }
  if (req.method !== 'POST') return res.status(405).setHeader('Allow', 'POST, GET, OPTIONS').end();
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const origin = `${proto}://${req.headers['x-forwarded-host'] || req.headers.host}`;
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { return res.status(400).json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }); } }
  if (Array.isArray(body)) {
    const out = (await Promise.all(body.map(m => handle(m, origin)))).filter(Boolean);
    return out.length ? res.status(200).json(out) : res.status(202).end();
  }
  const out = await handle(body, origin);
  return out ? res.status(200).json(out) : res.status(202).end();
};
module.exports.handle = handle;
