// Tamil core: pure logic with no browser APIs, so it can be unit tested in Node.
// Voice scoring, the adaptive voice profile, tasks and the spoken briefing.

export const VOICE = {
  ACCEPT: 0.86,        // cosine score to accept a command on voice alone (WavLM SV model card uses 0.86)
  MIN_SPEECH_SEC: 1.0, // shorter clips give unreliable embeddings
  RECENT_MAX: 24,      // rolling samples that follow slow change (age, mic, room)
  RECENT_TTL_DAYS: 60,
  RECOVERY_TTL_DAYS: 14, // samples learnt after Face ID when the voice sounded different (fever, sore throat)
  LEARN_ABOVE: 0.90,   // only confident matches are learnt automatically
};

const DAY = 86400000;

export function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}

function mean(vectors) {
  const out = new Array(vectors[0].length).fill(0);
  for (const v of vectors) {
    const n = Math.hypot(...v) || 1; // unit-normalise so no single loud clip dominates
    for (let i = 0; i < v.length; i++) out[i] += v[i] / n;
  }
  return out.map(x => x / vectors.length);
}

export function newProfile() {
  return { base: [], recent: [], enrolledAt: null, updatedAt: null };
}

/** Samples still in date. Base samples never expire; they change only on re-enrolment. */
export function liveSamples(profile, now = Date.now()) {
  const recent = profile.recent.filter(s => now - s.at < (s.recovery ? VOICE.RECOVERY_TTL_DAYS : VOICE.RECENT_TTL_DAYS) * DAY);
  return [...profile.base, ...recent];
}

/** Score one embedding against the profile: half centroid match, half the mean of the 3 closest samples. */
export function scoreVoice(embedding, profile, now = Date.now()) {
  const samples = liveSamples(profile, now);
  if (!samples.length) return 0;
  const centroid = mean(samples.map(s => s.v));
  const sims = samples.map(s => cosine(embedding, s.v)).sort((a, b) => b - a);
  const top = sims.slice(0, 3);
  return 0.5 * cosine(embedding, centroid) + 0.5 * (top.reduce((a, b) => a + b, 0) / top.length);
}

/** How consistent the enrolment is: each base sample scored against the others. */
export function enrolmentQuality(profile) {
  const base = profile.base;
  if (base.length < 3) return { min: 0, median: 0, ok: false };
  const scores = base.map((s, i) => scoreVoice(s.v, { base: base.filter((_, j) => j !== i), recent: [] }));
  const sorted = [...scores].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  return { min: sorted[0], median, ok: median >= 0.9 && sorted[0] >= VOICE.ACCEPT };
}

/** Learn a sample after a confident match, or after Face ID confirmed a voice that sounded different. */
export function learn(profile, embedding, { recovery = false, now = Date.now() } = {}) {
  const recent = profile.recent.filter(s => now - s.at < (s.recovery ? VOICE.RECOVERY_TTL_DAYS : VOICE.RECENT_TTL_DAYS) * DAY);
  recent.push({ v: Array.from(embedding), at: now, recovery });
  while (recent.length > VOICE.RECENT_MAX) recent.shift();
  return { ...profile, recent, updatedAt: now };
}

/** accept: run it. confirm: ask for Face ID (voice unsure or clip too short). */
export function decide(score, speechSec) {
  if (speechSec < VOICE.MIN_SPEECH_SEC) return 'confirm';
  return score >= VOICE.ACCEPT ? 'accept' : 'confirm';
}

export function reenrolDue(profile, now = Date.now()) {
  return !!profile.enrolledAt && now - profile.enrolledAt > 180 * DAY;
}

// ---------- Tasks ----------

let seq = 0;
export function makeTask(title, due = null, now = Date.now()) {
  return { id: `t${now.toString(36)}${(seq++).toString(36)}`, title: title.trim(), due, done: false, createdAt: now, remindedAt: null };
}

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

/** Pull a due time out of plain speech. Returns { due (ms) | null, rest (text without the time words) }. */
export function parseDue(text, now = new Date()) {
  let t = ` ${text} `;
  let day = null;
  let hour = null, minute = 0;
  const take = re => { const m = t.match(re); if (m) t = t.replace(m[0], ' '); return m; };

  if (take(/\s(tonight)\s/i)) { day = 0; hour = 20; }
  if (take(/\s(today)\s/i)) day = 0;
  if (take(/\s(tomorrow)\s/i)) day = 1;
  const wd = take(/\s(?:on\s+)?(?:this\s+|next\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\s/i);
  if (wd) {
    const target = WEEKDAYS.indexOf(wd[1].toLowerCase());
    day = (target - now.getDay() + 7) % 7 || 7;
  }
  const inMatch = take(/\s(?:in)\s+(\d+|an?|one|two|three|half an?)\s*(minutes?|mins?|hours?|hrs?)\s/i);
  if (inMatch) {
    const words = { a: 1, an: 1, one: 1, two: 2, three: 3 };
    let n = /half/i.test(inMatch[1]) ? 0.5 : (words[inMatch[1].toLowerCase()] ?? Number(inMatch[1]));
    const ms = /h/i.test(inMatch[2]) ? n * 3600000 : n * 60000;
    return { due: now.getTime() + ms, rest: tidy(t) };
  }
  const tm = [...t.matchAll(/\s(at|by|around)?\s*(\d{1,2})(?:[:.](\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?(?=\s)/gi)]
    .find(x => x[1] || x[3] || x[4]);
  if (tm) { // only a time when it says "at", has minutes or AM/PM
    t = t.replace(tm[0], ' ');
    hour = Number(tm[2]); minute = Number(tm[3] || 0);
    const ap = (tm[4] || '').toLowerCase().replace(/\./g, '');
    if (ap === 'pm' && hour < 12) hour += 12;
    if (ap === 'am' && hour === 12) hour = 0;
    if (!ap && hour < 8) hour += 12; // "at 5" most likely means 5 PM
  }
  if (take(/\s(morning)\s/i) && hour === null) hour = 9;
  if (take(/\s(afternoon)\s/i) && hour === null) hour = 14;
  if (take(/\s(evening)\s/i) && hour === null) hour = 18;

  if (day === null && hour === null) return { due: null, rest: tidy(text) };
  const d = new Date(now);
  d.setSeconds(0, 0);
  if (day !== null) d.setDate(d.getDate() + day);
  if (hour !== null) d.setHours(hour, minute);
  else d.setHours(9, 0);
  if (day === null && d.getTime() <= now.getTime()) d.setDate(d.getDate() + 1); // "at 9" already passed today
  return { due: d.getTime(), rest: tidy(t) };
}

function tidy(s) {
  return s.replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1').replace(/^[\s,]+|[\s,.]+$/g, '').trim();
}

/** Offline commands that work with no AI key at all. Returns null when the brain should handle it. */
export function offlineIntent(text, now = new Date()) {
  const s = text.trim().replace(/^(hey |ok |okay )?tamil[,!]?\s*/i, '');
  let m;
  if ((m = s.match(/^(?:please\s+)?(?:remind me to|remind me|add (?:a )?task(?: to)?|add to my list|i need to|i have to|don'?t let me forget to)\s+(.+)$/i))) {
    const { due, rest } = parseDue(m[1], now);
    return { type: 'add_task', title: cap(rest.replace(/^to\s+/i, '')), due };
  }
  if (/^(what'?s|what is|whats|tell me|read me|read)\b.*\b(plate|list|tasks?|to ?dos?|pending|due|today|agenda|reminders?)\b/i.test(s) || /^(brief me|briefing|status|what do i have)/i.test(s)) {
    return { type: 'brief' };
  }
  if ((m = s.match(/^(?:i(?:'ve| have)?\s+)?(?:done|finished|completed|did)\s+(?:with\s+)?(?:the\s+)?(.+)$/i)) || (m = s.match(/^(?:mark|tick)\s+(.+?)\s+(?:as\s+)?(?:done|complete|finished)$/i))) {
    return { type: 'complete_task', match: m[1] };
  }
  if (/^(what(?:'s| is) the )?time( is it)?\??$/i.test(s) || /^what time is it/i.test(s)) return { type: 'time' };
  if (/^(lock|lock up|lock down|lock everything( down)?|goodbye|good night|sleep)\b/i.test(s)) return { type: 'lock' };
  return null;
}

function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }

export function findTask(tasks, words) {
  const q = words.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(w => w.length > 2);
  let best = null, bestHits = 0;
  for (const t of tasks.filter(t => !t.done)) {
    const title = t.title.toLowerCase();
    const hits = q.filter(w => title.includes(w)).length;
    if (hits > bestHits) { best = t; bestHits = hits; }
  }
  return bestHits ? best : null;
}

export function sayWhen(due, now = new Date()) {
  const d = new Date(due);
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '');
  const days = Math.round((startOfDay(d) - startOfDay(now)) / DAY);
  if (days === 0) return `today at ${time}`;
  if (days === 1) return `tomorrow at ${time}`;
  if (days === -1) return `yesterday at ${time}`;
  if (days > 1 && days < 7) return `${d.toLocaleDateString('en-US', { weekday: 'long' })} at ${time}`;
  return `${d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} at ${time}`;
}

function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); }

export function greeting(now = new Date()) {
  const h = now.getHours();
  return h < 5 ? 'Up late, Hemi' : h < 12 ? 'Good morning, Hemi' : h < 17 ? 'Good afternoon, Hemi' : 'Good evening, Hemi';
}

/** The spoken briefing: overdue first, then today, then a count of what's later. */
export function briefing(tasks, now = new Date(), { withGreeting = true } = {}) {
  const open = tasks.filter(t => !t.done);
  const end = startOfDay(now) + DAY;
  const overdue = open.filter(t => t.due && t.due < now.getTime());
  const today = open.filter(t => t.due && t.due >= now.getTime() && t.due < end);
  const later = open.filter(t => !t.due || t.due >= end);
  const parts = [];
  if (withGreeting) parts.push(`${greeting(now)}.`);
  if (!open.length) { parts.push('Your list is clear. Tell me what to keep an eye on.'); return parts.join(' '); }
  if (overdue.length) parts.push(`${count(overdue.length, 'thing is', 'things are')} past due: ${list(overdue.map(t => t.title))}.`);
  if (today.length) parts.push(`Today you have ${list(today.map(t => `${t.title} ${sayWhen(t.due, now).replace('today ', '')}`))}.`);
  if (!overdue.length && !today.length) parts.push('Nothing is due today.');
  if (later.length) parts.push(`${count(later.length, 'more thing is', 'more things are')} on your list after that.`);
  return parts.join(' ');
}

function count(n, one, many) { return `${n === 1 ? 'One' : n} ${n === 1 ? one : many}`; }
function list(items) {
  if (items.length <= 1) return items.join('');
  if (items.length > 4) return `${items.slice(0, 3).join(', ')}, and ${items.length - 3} more`;
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/** Tasks whose due time has arrived and that Tamil hasn't announced yet. */
export function dueNow(tasks, now = Date.now()) {
  return tasks.filter(t => !t.done && t.due && t.due <= now && (!t.remindedAt || t.remindedAt < t.due));
}
