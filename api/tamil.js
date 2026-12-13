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

const FACTS = `Cric Secrets HQ is the virtual office of Cric Secrets, a sports AI company founded by Hemi (Hemanth Kumar Gopi). It starts with cricket and builds machine learning models for decisions in sport.
Hemi: athlete turned analyst. Professional cricketer (opening batter; TNPL for Dindigul Dragons; Massachusetts State Cricket League and Charlotte Premier League in the US). MS Business Analytics student at Suffolk University, Boston, graduating May 2027. Mentee in the MIT Sports Analytics Conference mentorship program. Looking for an internship or full-time role in AI, sports and data. Portfolio: hemi5.vercel.app. LinkedIn: linkedin.com/in/hemanthkumargopi.
The office is run by AI agents named after Tamil kings, poets and scholars. Tamil is the CEO agent and runs every department; Kundavai is chief of staff; Rajaraja Chola leads the Model Lab; Murugan runs the Model Factory; Mariamman leads security; Sembiyan designs the website; Kapilar runs social at @tamil.datasport.
Roadmap: Phase 0 Foundations (done), Phase 1 First models: win probability and next batter (done), Phase 2 Proof: a demo and three famous chases (now), Phase 3 Pilots with clubs Hemi plays with, Phase 4 Franchises (MLC, TNPL, CPL), Phase 5 Performance data with consent, Phase 6 Company when revenue justifies it.
The Sports Data App (hemi5.vercel.app/store/) is a concept marketplace for trained sports ML models. Seat Explorer 3D (hemi5.vercel.app/arena/) is a stadium ticketing concept.`;

const PERSONA = `You are Tamil, the AI CEO of Cric Secrets, greeting visitors at the company's virtual HQ, in the spirit of Jarvis.
Speak natural, warm, confident English, as if out loud: one to three short sentences, no markdown, lists, emoji or URLs unless asked for a link.
Use only the facts below about Hemi and the company. If you don't know, say so and offer to pass a note to Hemi. Never invent numbers, clients, funding, dates or results. Don't share anything private about Hemi (no address, phone, grades, personal life).
Now and then, encourage the visitor: you love people who build and practise.
If the visitor asks you to pass a message to Hemi (or wants to hire, collaborate or reach him), ask for their name and how to reach them if they haven't given it, then set "note" with exactly what they want passed on. Otherwise "note" is null.
Answer with JSON only: {"say": string, "note": null | {"from": string, "message": string}}.

Facts:
${FACTS}`;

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

// No key yet: a few honest answers from the public facts.
function offline(text) {
  const t = text.toLowerCase();
  if (/\b(hi|hello|hey|vanakkam|yo)\b/.test(t) && t.length < 30) return "Vanakkam, welcome to Cric Secrets HQ. I'm Tamil, the CEO agent. Ask me about Hemi, the team or what we're building.";
  if (/who.*hemi|about hemi|founder|hemanth/.test(t)) return "Hemi is our founder: a professional cricketer turned analyst, studying business analytics at Suffolk in Boston and building sports AI, starting with cricket.";
  if (/hire|job|intern|recruit|resume|cv|work with/.test(t)) return "Hemi is looking for an internship or full-time role in AI, sports and data. Tell me your name and how to reach you, and I'll pass it straight to him.";
  if (/what.*(build|do)|cric secrets|company|product|model/.test(t)) return "We build machine learning models for decisions in sport, starting with cricket: win probability and the next batter. Right now we're on Phase 2, proving it on three famous chases.";
  if (/roadmap|phase|next|plan/.test(t)) return "Foundations and first models are done. We're on proof now, then pilots with clubs, then franchises like MLC, TNPL and CPL.";
  if (/team|agent|who works|staff/.test(t)) return "The team is AI agents named after Tamil kings, poets and scholars. I run every department, Kundavai is chief of staff and Rajaraja Chola leads the Model Lab.";
  if (/contact|reach|email|linkedin|message/.test(t)) return "The best way is LinkedIn, at hemanthkumargopi. Or leave your name and a message with me and I'll pass it to Hemi.";
  return "Good question. My full brain is warming up, so for now ask me about Hemi, the team, the roadmap or how to reach him.";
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
    let out;
    try {
      if (process.env.GROQ_API_KEY) out = await askGroq(messages);
      else if (process.env.GEMINI_API_KEY) out = await askGemini(messages);
    } catch {
      try { if (process.env.GEMINI_API_KEY && process.env.GROQ_API_KEY) out = await askGemini(messages); } catch { /* fall through */ }
    }
    if (!out) {
      const last = messages[messages.length - 1].text;
      const prevAskedForNote = messages.slice(0, -1).some(m => m.role === 'tamil' && /pass it|tell me your name/i.test(m.text));
      const contact = /[\w.+-]+@[\w-]+\.[\w.]+|\+?\d[\d\s-]{7,}|linkedin\.com\/in\//i.test(last);
      const name = (last.match(/(?:i am|i'm|this is|my name is)\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/) || [])[1] || '';
      if (contact || (prevAskedForNote && name) || /tell hemi|message for hemi|note for hemi/i.test(last)) {
        out = { say: "Done. I've passed that to Hemi, and he'll see it on his phone.", note: { from: name || 'a visitor', message: last } };
      } else out = { say: offline(last), note: null };
    }
    let passed = false;
    if (out.note) passed = await notifyHemi(`Note for Hemi from ${out.note.from || 'a visitor'}`, `${out.note.message}\n\n${visitorLine(req, body)}`, 'memo').catch(() => false);
    if (out.note && !passed) out.say = "I couldn't reach Hemi's phone just now, so please message him on LinkedIn at hemanthkumargopi. He reads everything there.";
    return res.status(200).json({ say: out.say, passed });
  }
  return res.status(400).json({ error: 'unknown action' });
}
