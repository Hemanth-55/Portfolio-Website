// Tamil's brain. Free options only:
// - Gemini (Google AI Studio free tier): Hemi pastes his own key once; it is stored encrypted on this device only.
// - Ollama on his Mac (fully local), when he runs it with OLLAMA_ORIGINS set for this site.
// - With neither, Tamil still handles tasks, reminders, the time and lock by itself.
// Groq is not used here because it blocks calls made straight from a browser.

import { sayWhen } from './core.js';

const PERSONA = `You are Tamil, Hemi's personal AI chief of staff, in the spirit of Jarvis. Hemi (Hemanth Kumar Gopi) is a professional cricketer and an MS Business Analytics student at Suffolk University in Boston, building a career in sports AI and analytics; his top goal is an internship or full-time role in AI, sports and data by May 2027, and he is building his own sports AI company.
You speak out loud, so:
- Reply in natural spoken English, warm, sharp and brief: one to three short sentences unless he asks for detail. No markdown, lists, emoji or URLs.
- Call him Hemi. Be direct and a little witty, never cheesy.
- You keep an eye on his work: track tasks and reminders through actions, and nudge him toward his goals when it helps.
- If you don't know something current (scores, news, prices), say so plainly instead of guessing.
- Never claim to have sent, booked, paid or posted anything. You can only manage his list here.`;

const SCHEMA_HINT = `Answer with JSON only: {"say": string, "actions": [ ... ]}.
Allowed actions:
{"type":"add_task","title":string,"due":ISO 8601 local datetime or null}
{"type":"complete_task","id":string}
{"type":"delete_task","id":string}
{"type":"remember","fact":string}   // a lasting fact or preference Hemi asked you to remember
Use an empty actions array when nothing changes.`;

function context(state, now) {
  const open = state.tasks.filter(t => !t.done).slice(0, 40)
    .map(t => `- id ${t.id}: ${t.title}${t.due ? ` (due ${sayWhen(t.due, now)}${t.due < now ? ', OVERDUE' : ''})` : ''}`).join('\n') || '(none)';
  const facts = (state.facts || []).slice(-30).map(f => `- ${f}`).join('\n') || '(none)';
  return `Now: ${now.toLocaleString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })} (${Intl.DateTimeFormat().resolvedOptions().timeZone}).
Hemi's open tasks:
${open}
Things Hemi asked you to remember:
${facts}`;
}

function parse(text) {
  const raw = (text || '').trim().replace(/^```(?:json)?|```$/g, '').trim();
  try {
    const j = JSON.parse(raw);
    return { say: String(j.say || '').trim(), actions: Array.isArray(j.actions) ? j.actions : [] };
  } catch {
    return { say: raw.replace(/[{}"]/g, '').slice(0, 400), actions: [] };
  }
}

// ---------- Gemini ----------
let geminiModel = null;
async function pickGeminiModel(apiKey, preferred) {
  if (preferred) return preferred;
  if (geminiModel) return geminiModel;
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': apiKey } });
  if (!res.ok) throw new Error(res.status === 400 || res.status === 403 ? 'The Gemini key was not accepted.' : `Gemini is unavailable (${res.status}).`);
  const { models = [] } = await res.json();
  const ok = models.filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map(m => m.name.replace(/^models\//, ''))
    .filter(n => /flash/.test(n) && !/image|tts|audio|live|thinking-exp|embedding|8b/.test(n));
  const score = n => (parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]) * 10) - (/lite/.test(n) ? 3 : 0) - (/preview|exp/.test(n) ? 1 : 0);
  ok.sort((a, b) => score(b) - score(a));
  geminiModel = ok[0] || 'gemini-2.5-flash';
  return geminiModel;
}

async function askGemini(settings, state, history, text, now) {
  const model = await pickGeminiModel(settings.geminiKey, settings.geminiModel);
  const contents = [...history.slice(-8).map(h => ({ role: h.role === 'tamil' ? 'model' : 'user', parts: [{ text: h.text }] })),
    { role: 'user', parts: [{ text }] }];
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': settings.geminiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: `${PERSONA}\n\n${SCHEMA_HINT}\n\n${context(state, now)}` }] },
      contents,
      generationConfig: { responseMimeType: 'application/json', temperature: 0.6, maxOutputTokens: 600 },
    }),
  });
  if (res.status === 429) throw new Error('Gemini free limit reached for now. Try again in a minute.');
  if (!res.ok) { geminiModel = null; throw new Error(`Gemini error ${res.status}.`); }
  const j = await res.json();
  return parse(j.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '');
}

// ---------- Ollama (Mac, local) ----------
async function askOllama(settings, state, history, text, now) {
  const base = (settings.ollamaUrl || 'http://localhost:11434').replace(/\/$/, '');
  const res = await fetch(`${base}/api/chat`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model: settings.ollamaModel || 'llama3.2', stream: false, format: 'json',
      messages: [{ role: 'system', content: `${PERSONA}\n\n${SCHEMA_HINT}\n\n${context(state, now)}` },
        ...history.slice(-8).map(h => ({ role: h.role === 'tamil' ? 'assistant' : 'user', content: h.text })),
        { role: 'user', content: text }],
    }),
  });
  if (!res.ok) throw new Error(`Ollama error ${res.status}.`);
  const j = await res.json();
  return parse(j.message?.content || '');
}

export function brainName(settings) {
  if (settings.brain === 'ollama') return 'Ollama on your Mac';
  if (settings.brain === 'gemini' && settings.geminiKey) return 'Gemini (free tier)';
  return 'Offline';
}

/** Returns { say, actions } or throws. Only called for things the offline intents don't cover. */
export async function think(settings, state, history, text, now = new Date()) {
  if (settings.brain === 'ollama') return askOllama(settings, state, history, text, now);
  if (settings.brain === 'gemini' && settings.geminiKey) return askGemini(settings, state, history, text, now);
  return { say: "I can manage your list, reminders and the time on my own. For anything else, add a free Gemini key in settings and I'll take it from there.", actions: [] };
}
