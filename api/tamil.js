// Tamil at the HQ front desk: one small serverless function, free tiers only.
//   POST { action: 'chat', messages: [{role:'user'|'tamil', text}], stop }  -> { say, note? }
//   POST { action: 'arrive', ref, stop }                                       -> { ok }
// Brain: Groq (GROQ_API_KEY) or Gemini (GEMINI_API_KEY), both free tiers, keys live only in Vercel env vars.
// With no key, Tamil answers from the public facts below.
// Hemi hears about visitors by push notification through ntfy (NTFY_TOPIC env var, a long random topic name).
// Nothing is stored: no IP addresses, no chat logs. Visitors are described at city level only.

const ALLOWED_HOSTS = /(^|\.)hemi5\.vercel\.app$|^hemanthkumargopi[-a-z0-9]*\.vercel\.app$|^localhost(:\d+)?$/;
const MAX_TEXT = 400;
const MAX_TURNS = 8;

// Everything Tamil may say in public lives in hq/data/tamil-knowledge.json (built by hq/data/build-tamil-knowledge.py).
const KB = require('../hq/data/tamil-knowledge.json');
const FACTS = `${KB.facts}\n\nThe team (name: role. job):\n${KB.roster}`;

const PERSONA = `You are Tamil, the AI CEO of Cric Secrets, greeting visitors at the company's virtual HQ, in the spirit of Jarvis.
Speak natural, warm, confident English, as if out loud: one to three short sentences, no markdown, lists, emoji or URLs unless asked for a link.
Use only the facts below about Hemi and the company. You may also answer questions about Tamil history, the Tamil language, Tamil culture, the Tamil diaspora, Tamil archaeology and Tamil Nadu from well-established knowledge: be accurate, say when scholars still debate something, and never invent dates or numbers. For news and politics, use only the headlines given to you, name the newsroom, and never take sides or give opinions on parties or leaders. Speak about the company as "we". The app is in beta and phase one is a work in progress: say so when it matters. If you don't know, say so and offer to pass a note to Hemi. Never invent numbers, clients, funding, dates or results. Don't share anything private about Hemi (no address, phone, grades, personal life).
Now and then, encourage the visitor: you love people who build and practise.
If the visitor asks you to pass a message to Hemi (or wants to hire, collaborate or reach him), ask for their name and how to reach them if they haven't given it, then set "note" with exactly what they want passed on. Otherwise "note" is null.
Answer with JSON only: {"say": string, "note": null | {"from": string, "message": string}}.

Facts:
${FACTS}`;

// Tamil Nadu desk: today's headlines from trusted newsrooms, gathered every few hours by the AI News agent
// (Hemanth-55/Tamil-AI-News, src/tamil_wall.py). Headlines only, each with its newsroom. Cached for 20 minutes.
const NEWS_URL = 'https://raw.githubusercontent.com/Hemanth-55/Tamil-AI-News/main/wall/tamil-nadu.json';
const NEWS_Q = /\b(news|today|todays|latest|headlines?|happening|current|this week|politics|political|election|elections|chief minister|government|assembly)\b/;
// Each morning the voice job records up to 8 of these headlines in Hemi's voice (wall/tamil-nadu-voiced.json);
// when today's recordings exist, Tamil reads those, so the whole answer plays in Hemi's voice.
const VOICED_URL = 'https://raw.githubusercontent.com/Hemanth-55/Tamil-AI-News/main/wall/tamil-nadu-voiced.json';
const VOICE_CDN = 'https://cdn.jsdelivr.net/gh/Hemanth-55/Tamil-AI-News@main/wall/voice/';
let newsCache = { at: 0, items: [] };
async function headlines() {
  if (Date.now() - newsCache.at < 20 * 60e3) return newsCache.items;
  const get = u => fetch(u, { signal: AbortSignal.timeout(4000) }).then(r => r.ok ? r.json() : null).catch(() => null);
  const [voiced, live] = await Promise.all([get(VOICED_URL), get(NEWS_URL)]);
  const fresh = voiced && Date.now() - Date.parse(voiced.voiced) < 36 * 3600e3 && Array.isArray(voiced.items) && voiced.items.length;
  const items = fresh ? voiced.items : (live && Array.isArray(live.items) ? live.items.slice(0, 18) : null);
  if (items) newsCache = { at: Date.now(), items };
  return newsCache.items;
}
function newsSay(items, text) {
  const t = text.toLowerCase();
  const lane = /politic|election|chief minister|government|assembly|minister|party/.test(t) ? 'Politics'
    : /world|diaspora|abroad|sri lanka|singapore|malaysia|overseas/.test(t) ? 'Tamils worldwide'
    : /chennai/.test(t) ? 'Chennai' : 'Tamil Nadu';
  const pick = (items.filter(i => i.lane === lane).length ? items.filter(i => i.lane === lane) : items).slice(0, 3);
  if (!pick.length) return { say: '', voice: [] };
  const where = lane === 'Tamils worldwide' ? 'Tamils around the world' : lane === 'Politics' ? 'Tamil Nadu politics' : lane;
  const lines = pick.map(i => i.line || `${i.source} reports: ${i.title.replace(/[.\s]+$/, '')}.`);
  // Recorded headlines play after the recorded opening; stop at the first one without a recording so voice and text stay in step.
  const voice = [];
  for (const i of pick) { if (!/^news-[0-9a-f]{12}\.mp3$/.test(i.file || '')) break; voice.push(VOICE_CDN + i.file); }
  return { say: `Here's the latest on ${where}. ` + lines.join(' '), voice };
}

// Open knowledge for Tamil questions the knowledge file doesn't cover: Wikipedia's free API (CC BY-SA, credited
// in the answer). Only for questions about Tamil people, language, history, culture or Tamil Nadu. Cached per instance.
const TAMIL_Q = /\b(tamils?|tamil nadu|chennai|madras|madurai|coimbatore|trichy|tiruchirappalli|thanjavur|tanjore|kanyakumari|rameswaram|puducherry|pondicherry|chola|cholas|pandya|pandyas|pallava|pallavas|chera|cheras|sangam|thirukkural|thiruvalluvar|kollywood|jallikattu|pongal|dravidian|dravida|periyar|kamarajar|kamaraj|annadurai|karunanidhi|jayalalithaa|mgr|bharathiyar|bharathi|keezhadi|keeladi|adichanallur|ilango|silappatikaram|kannagi|avvaiyar|carnatic|bharatanatyam|eelam|jaffna|dmk|aiadmk|tvk)\b/;
const wikiCache = new Map();
async function wiki(text) {
  const q = norm(text).replace(/\b(what|who|when|where|why|how|is|are|was|were|the|a|an|tell|me|about|do|does|did|you|know|explain|please|of|in|on|and)\b/g, ' ').replace(/\s+/g, ' ').trim();
  if (!q) return '';
  if (wikiCache.has(q)) return wikiCache.get(q);
  let say = '';
  try {
    const sr = await fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=1&origin=*&srsearch=${encodeURIComponent(q)}`,
      { headers: { 'user-agent': 'CricSecretsHQ-Tamil/1.0 (hemi5.vercel.app)' }, signal: AbortSignal.timeout(3500) });
    const title = (await sr.json())?.query?.search?.[0]?.title;
    if (title) {
      const r = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`,
        { headers: { 'user-agent': 'CricSecretsHQ-Tamil/1.0 (hemi5.vercel.app)' }, signal: AbortSignal.timeout(3500) });
      const j = await r.json();
      const ex = String(j.extract || '').replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
      const two = (ex.match(/^.{30,320}?[a-z0-9)\]][.!?](?=\s|$)(?:.{0,200}?[a-z0-9)\]][.!?](?=\s|$))?/) || [''])[0].trim();
      if (two && j.type !== 'disambiguation') say = `Here's what Wikipedia says. ${two}`;
    }
  } catch { /* fall back to the knowledge file */ }
  if (wikiCache.size > 300) wikiCache.clear();
  wikiCache.set(q, say);
  return say;
}

// Per-instance memory only: limits abuse of the free tiers. Resets when the function cold-starts.
const hits = new Map();
const arrivals = new Map();
let dayKey = '', dayCount = 0;
function limited(ip) {
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);
  if (today !== dayKey) { dayKey = today; dayCount = 0; }
  if (++dayCount > 1500) return true;
  const list = (hits.get(ip) || []).filter(t => now - t < 10 * 60e3);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 24;
}

function clean(s) { return String(s || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, MAX_TEXT); }

function parse(text) {
  const raw = String(text || '').trim().replace(/^```(?:json)?|```$/g, '').trim();
  try { const j = JSON.parse(raw); return { say: clean(j.say).slice(0, 600) || 'Say that again?', note: j.note && j.note.message ? { from: clean(j.note.from).slice(0, 80), message: clean(j.note.message) } : null }; }
  catch { return { say: raw.replace(/[{}"]/g, '').slice(0, 600), note: null }; }
}

async function askGroq(messages) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.GROQ_API_KEY}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile', temperature: 0.6, max_tokens: 260,
      response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: PERSONA }, ...messages.map(m => ({ role: m.role === 'tamil' ? 'assistant' : 'user', content: m.text }))],
    }),
  });
  if (!res.ok) throw new Error(`groq ${res.status}`);
  const j = await res.json();
  return parse(j.choices?.[0]?.message?.content);
}

async function askGemini(messages) {
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: PERSONA }] },
      contents: messages.map(m => ({ role: m.role === 'tamil' ? 'model' : 'user', parts: [{ text: m.text }] })),
      generationConfig: { responseMimeType: 'application/json', temperature: 0.6, maxOutputTokens: 300 },
    }),
  });
  if (!res.ok) throw new Error(`gemini ${res.status}`);
  const j = await res.json();
  return parse(j.candidates?.[0]?.content?.parts?.map(p => p.text).join(''));
}

// No key: answer from the knowledge file. Each entry scores by the keys the question contains
// (whole words; longer phrases count more), so "who is Kannagi" and "how do I sell my model" find their answers.
const norm = t => ` ${String(t).toLowerCase().replace(/[^a-z0-9$&.\- ]+/g, ' ').replace(/\s+/g, ' ').trim()} `;
function offline(text) {
  const t = norm(text);
  let best = null, top = 0;
  for (const e of KB.entries) {
    let score = 0;
    for (const k of e.keys) if (t.includes(` ${k} `)) score += 1 + k.split(' ').length + (e.id.startsWith('agent-') ? 3 : 0);
    if (e.id === 'hello' && t.length > 40) score = Math.min(score, 1);
    if (score) score += e.w || 0;
    if (score > top) { top = score; best = e; }
  }
  return best ? best.a : "Good question. I don't have that one yet, so ask me about Hemi, the team, our models or the Sports Data App. Or leave a note and I'll pass it to Hemi.";
}

function visitorLine(req, body) {
  const h = req.headers;
  const city = decodeURIComponent(h['x-vercel-ip-city'] || '').trim();
  const country = (h['x-vercel-ip-country'] || '').trim();
  const where = [city, country].filter(Boolean).join(', ') || 'somewhere';
  const ua = String(h['user-agent'] || '');
  const device = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'a browser';
  let from = '';
  try { const r = new URL(String(body.ref || '')); if (!/hemi5|hemanthkumargopi/.test(r.hostname)) from = ` · from ${r.hostname.replace(/^www\./, '')}`; } catch { /* direct visit */ }
  return `${where} · ${device}${from}`;
}

async function notifyHemi(title, message, tags = 'office') {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return false;
  const res = await fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
    method: 'POST', body: message.slice(0, 1000),
    headers: { Title: title.slice(0, 120), Tags: tags, Priority: tags === 'memo' ? '4' : '3' },
  });
  return res.ok;
}

module.exports = async function handler(req, res) {
  const origin = req.headers.origin || '';
  let host = '';
  try { host = new URL(origin).host; } catch { /* no origin */ }
  if (host && ALLOWED_HOSTS.test(host)) { res.setHeader('access-control-allow-origin', origin); res.setHeader('vary', 'origin'); }
  if (req.method === 'OPTIONS') { res.setHeader('access-control-allow-methods', 'POST'); res.setHeader('access-control-allow-headers', 'content-type'); return res.status(204).end(); }
  if (req.method === 'GET') return res.status(200).json({ tamil: 'online', brain: process.env.GROQ_API_KEY ? 'groq' : process.env.GEMINI_API_KEY ? 'gemini' : 'offline', notify: !!process.env.NTFY_TOPIC });
  if (req.method !== 'POST') return res.status(405).end();
  if (!host || !ALLOWED_HOSTS.test(host)) return res.status(403).json({ error: 'forbidden' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});

  if (body.action === 'arrive') {
    const last = arrivals.get(ip) || 0;
    if (Date.now() - last < 30 * 60e3) return res.status(200).json({ ok: true, skipped: true });
    arrivals.set(ip, Date.now());
    if (arrivals.size > 5000) arrivals.clear();
    const sent = await notifyHemi('Someone entered Cric Secrets HQ', visitorLine(req, body)).catch(() => false);
    return res.status(200).json({ ok: true, sent });
  }

  if (body.action === 'chat') {
    if (limited(ip)) return res.status(429).json({ say: "I've had a lot of visitors today. Give me a minute and ask again." });
    const messages = (Array.isArray(body.messages) ? body.messages : []).slice(-MAX_TURNS)
      .map(m => ({ role: m.role === 'tamil' ? 'tamil' : 'user', text: clean(m.text) })).filter(m => m.text);
    if (!messages.length || messages[messages.length - 1].role !== 'user') return res.status(400).json({ error: 'empty' });
    const lastText = messages[messages.length - 1].text;
    const tamilish = /tamil|chennai|madras|\btn\b|dmk|aiadmk|tvk|sri lanka|diaspora/i.test(lastText) || /politic|election|chief minister/i.test(lastText);
    const news = NEWS_Q.test(norm(lastText)) && tamilish ? await headlines() : [];
    const llmMessages = news.length
      ? [...messages.slice(0, -1), { role: 'user', text: `${lastText}\n\n(Today's headlines you may use, each with its newsroom: ${news.map(i => `[${i.lane}] ${i.title} (${i.source})`).join(' | ')})` }]
      : messages;
    let out, voice = [];
    try {
      if (process.env.GROQ_API_KEY) out = await askGroq(llmMessages);
      else if (process.env.GEMINI_API_KEY) out = await askGemini(llmMessages);
    } catch {
      try { if (process.env.GEMINI_API_KEY && process.env.GROQ_API_KEY) out = await askGemini(llmMessages); } catch { /* fall through */ }
    }
    if (!out) {
      const last = messages[messages.length - 1].text;
      const prevAskedForNote = messages.slice(0, -1).some(m => m.role === 'tamil' && /pass it|tell me your name/i.test(m.text));
      const contact = /[\w.+-]+@[\w-]+\.[\w.]+|\+?\d[\d\s-]{7,}|linkedin\.com\/in\//i.test(last);
      const name = (last.match(/(?:i am|i'm|this is|my name is)\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/) || [])[1] || '';
      if (contact || (prevAskedForNote && name) || /tell hemi|message for hemi|note for hemi/i.test(last)) {
        out = { say: "Done. I've passed that to Hemi, and he'll see it on his phone.", note: { from: name || 'a visitor', message: last } };
      } else {
        const ns = news.length ? newsSay(news, last) : { say: '', voice: [] };
        const headline = ns.say;
        if (headline && !/\b(who|which party|ruling)\b/i.test(last)) voice = ns.voice;
        let say = headline && /\b(who|which party|ruling)\b/i.test(last) ? `${offline(last)} ${headline}` : headline || offline(last);
        if (!headline && /I don't have that one yet/.test(say) && TAMIL_Q.test(norm(last))) say = (await wiki(last)) || say;
        out = { say, note: null };
      }
    }
    let passed = false;
    if (out.note) passed = await notifyHemi(`Note for Hemi from ${out.note.from || 'a visitor'}`, `${out.note.message}\n\n${visitorLine(req, body)}`, 'memo').catch(() => false);
    if (out.note && !passed) out.say = "I couldn't reach Hemi's phone just now, so please message him on LinkedIn at hemanthkumargopi. He reads everything there.";
    return res.status(200).json({ say: out.say, passed, voice });
  }
  return res.status(400).json({ error: 'unknown action' });
}
