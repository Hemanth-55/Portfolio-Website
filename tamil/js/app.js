// Tamil: Hemi's private voice assistant.
// Locked to him two ways: a Face ID / Touch ID passkey opens it, and every command must match his voiceprint.
// When the voice doesn't match, Tamil asks for Face ID / Touch ID instead of answering.

import * as vault from './vault.js';
import * as ear from './ear.js';
import * as mouth from './mouth.js';
import * as vp from './voiceprint.js';
import * as core from './core.js';
import { think, brainName } from './brain.js';

const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.search);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

let state = null;            // decrypted: { profile, tasks, facts, settings, history }
let mode = 'locked';         // locked | idle | listening | thinking | speaking | denied
let session = null;          // current listen() handle
let lastActive = Date.now();
let hiddenAt = 0;

const defaults = () => ({
  profile: core.newProfile(), tasks: [], facts: [], history: [],
  settings: { voiceName: '', lang: 'en-IN', stt: 'auto', brain: 'gemini', geminiKey: '', geminiModel: '', ollamaUrl: '' },
});

// ---------------- UI helpers ----------------
function setStatus(text, cls = '') { const el = $('#status'); el.textContent = text; el.className = `status ${cls}`; }
function show(you, reply) { if (you !== undefined) $('#you').textContent = you; if (reply !== undefined) $('#reply').textContent = reply; }
let toastTimer;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 3200); }
function setMode(m) {
  mode = m;
  const unlocked = m !== 'locked';
  ['#btnTasks', '#btnSettings', '#btnLock'].forEach(s => { $(s).hidden = !unlocked; });
  $('#orbBtn').setAttribute('aria-label', { locked: 'Unlock Tamil', idle: 'Talk to Tamil', listening: 'Stop listening', thinking: 'Thinking', speaking: 'Stop speaking', denied: 'Talk to Tamil' }[m]);
  const desktop = matchMedia('(pointer:fine)').matches;
  $('#hint').innerHTML = m === 'locked' ? 'Tap to unlock with Face ID or Touch ID'
    : m === 'listening' ? 'Listening. Pause when you\'re done.'
    : desktop ? 'Tap the orb or hold <kbd>space</kbd> to talk' : 'Tap the orb to talk';
}
async function persist() { if (vault.isUnlocked() && state) await vault.save(state); }

function speak(text) {
  show(undefined, text);
  setMode('speaking'); setStatus('Speaking');
  return mouth.say(text).then(() => { if (mode === 'speaking') { setMode('idle'); setStatus('Ready'); } });
}

// ---------------- Orb ----------------
const orb = { canvas: $('#orb'), t: 0, amp: 0.15, target: 0.15, hue: 0 };
function drawOrb() {
  const c = orb.canvas, dpr = Math.min(2, devicePixelRatio || 1);
  const w = c.clientWidth * dpr, h = c.clientHeight * dpr;
  if (c.width !== w) { c.width = w; c.height = h; }
  const g = c.getContext('2d');
  g.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, R = w * 0.2;
  const level = mode === 'listening' ? ear.micLevel() : mode === 'speaking' ? 0.35 + 0.25 * Math.sin(orb.t * 7) ** 2 : 0;
  orb.target = { locked: 0.05, idle: 0.12, listening: 0.18 + level * 0.6, thinking: 0.22, speaking: 0.2 + level * 0.4, denied: 0.08 }[mode];
  orb.amp += (orb.target - orb.amp) * 0.12;
  if (!reduceMotion) orb.t += mode === 'thinking' ? 0.035 : 0.012;
  const palette = {
    locked: ['rgba(120,80,95,.55)', 'rgba(60,25,45,.0)'],
    idle: ['#FFD98A', '#FF3D7F'], listening: ['#9FF5EC', '#2EC4B6'], thinking: ['#FFE6A8', '#FFC857'],
    speaking: ['#FFD98A', '#FF3D7F'], denied: ['#FFB0B0', '#FF6B6B'],
  }[mode];
  // Glow
  const glow = g.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 2.4);
  glow.addColorStop(0, mode === 'locked' ? 'rgba(255,61,127,.08)' : mode === 'listening' ? 'rgba(46,196,182,.28)' : 'rgba(255,61,127,.26)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = glow; g.fillRect(0, 0, w, h);
  // Three layered blobs, each a smooth closed curve of a few sine harmonics
  for (let layer = 2; layer >= 0; layer--) {
    const pts = 96, scale = 1 + layer * 0.07, a = orb.amp * (1 - layer * 0.25);
    g.beginPath();
    for (let i = 0; i <= pts; i++) {
      const th = (i / pts) * Math.PI * 2;
      const r = R * scale * (1 + a * (0.5 * Math.sin(3 * th + orb.t * 2 + layer) + 0.3 * Math.sin(5 * th - orb.t * 1.6 + layer * 2) + 0.2 * Math.sin(2 * th + orb.t * 2.7)));
      const x = cx + r * Math.cos(th), y = cy + r * Math.sin(th);
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    const grad = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.3);
    grad.addColorStop(0, palette[0]); grad.addColorStop(0.55, palette[1]); grad.addColorStop(1, 'rgba(40,8,30,.9)');
    g.globalAlpha = layer === 0 ? 1 : 0.22;
    g.fillStyle = grad; g.fill();
  }
  g.globalAlpha = 1;
  requestAnimationFrame(drawOrb);
}

// ---------------- Lock / unlock ----------------
async function unlock() {
  setStatus('Face ID', 'warn');
  try {
    mouth.prime();
    state = { ...defaults(), ...(await vault.unlock() || {}) };
    state.settings = { ...defaults().settings, ...state.settings };
    await mouth.loadVoices();
    state.settings.voiceName = mouth.useVoice(state.settings.voiceName);
    lastActive = Date.now();
    setMode('idle'); setStatus('Ready');
    vp.warmUp().catch(() => setStatus('Voice check offline: Face ID per command', 'warn'));
    const due = core.dueNow(state.tasks);
    due.forEach(t => { t.remindedAt = Date.now(); });
    let line = core.briefing(state.tasks);
    if (core.reenrolDue(state.profile)) line += ' Also, it has been six months since you taught me your voice. A quick refresh in settings keeps me sharp.';
    await persist();
    show('', '');
    speak(line);
    if (params.get('listen') === '1') setTimeout(startListening, 400);
  } catch (e) {
    setMode('locked');
    setStatus(e.name === 'NotAllowedError' ? 'Cancelled' : 'Locked', e.name === 'NotAllowedError' ? '' : 'bad');
    if (e.name !== 'NotAllowedError') toast(e.message);
  }
}

function lock(say = false) {
  session?.stop(); mouth.stop(); ear.closeMic();
  persist().finally(() => { vault.lock(); state = null; });
  closeSheets(); hideConfirm();
  setMode('locked'); setStatus('Locked'); show('', say ? 'Locked. See you soon, Hemi.' : '');
}

// ---------------- Listening ----------------
async function startListening() {
  if (mode === 'locked' || mode === 'listening' || mode === 'thinking') return;
  mouth.stop();
  lastActive = Date.now();
  setMode('listening'); setStatus('Listening', 'live'); show('', '');
  const privateWords = state.settings.stt === 'private' || !ear.canTranscribe;
  session = ear.listen({ lang: state.settings.lang, onInterim: t => show(t), transcribe: !privateWords });
  let heard;
  try { heard = await session.done; }
  catch (e) { setMode('idle'); setStatus('Mic blocked', 'bad'); toast(e.message); return; }
  finally { session = null; }
  await handle(heard);
}

async function handle({ text, pcm, speechSec, heard }) {
  if (heard && !text && pcm.length) {
    // Dictation unavailable or blocked (for example in a Home Screen app): transcribe on this device instead.
    setMode('thinking'); setStatus('Transcribing on device');
    try { text = await vp.transcribe(pcm); } catch { text = ''; }
  }
  if (!heard || !text) {
    setMode('idle'); setStatus('Ready');
    show('', heard ? "I didn't catch the words. Try once more?" : '');
    return;
  }
  show(text); setMode('thinking'); setStatus('Checking your voice');
  const now = new Date();
  const intent = core.offlineIntent(text, now);
  // Start the answer while the voice check runs; nothing is acted on until the voice is confirmed.
  const answerP = intent ? null : think(state.settings, state, state.history, text, now).catch(e => ({ error: e.message }));

  let embedding = null, score = 0;
  try { if (speechSec >= core.VOICE.MIN_SPEECH_SEC && pcm.length) { embedding = await vp.embed(pcm); score = core.scoreVoice(embedding, state.profile); } }
  catch { /* engine not available: falls through to Face ID */ }
  state.lastScore = embedding ? Math.round(score * 1000) / 1000 : null;
  let verdict = embedding ? core.decide(score, speechSec) : 'confirm';

  if (verdict === 'confirm') {
    const why = !embedding && speechSec < core.VOICE.MIN_SPEECH_SEC ? 'That was too short for me to check your voice.'
      : !embedding ? 'My voice check is still loading.' : 'Your voice sounded different.';
    const ok = await askConfirm(why);
    if (!ok) {
      setMode('denied'); setStatus('Not verified', 'bad');
      mouth.say("Sorry, I only answer to Hemi.");
      show(undefined, "Sorry, I only answer to Hemi.");
      setTimeout(() => { if (mode === 'denied') { setMode('idle'); setStatus('Ready'); } }, 2600);
      return;
    }
    if (embedding && speechSec >= core.VOICE.MIN_SPEECH_SEC) state.profile = core.learn(state.profile, embedding, { recovery: true });
  } else if (score >= core.VOICE.LEARN_ABOVE) {
    state.profile = core.learn(state.profile, embedding);
  }

  setStatus('Thinking');
  let reply;
  if (intent) reply = runIntent(intent, now);
  else {
    const res = await answerP;
    if (res.error) reply = `${res.error}`;
    else { applyActions(res.actions || []); reply = res.say || 'Done.'; }
  }
  state.history = [...state.history, { role: 'hemi', text }, { role: 'tamil', text: reply === '__lock__' ? 'Locked.' : reply }].slice(-12);
  lastActive = Date.now();
  await persist();
  renderTasks();
  if (reply === '__lock__') { lock(true); mouth.say('Locked. See you soon, Hemi.'); return; }
  speak(reply);
}

function runIntent(intent, now) {
  if (intent.type === 'add_task') {
    if (!intent.title) return 'What should I add?';
    const t = core.makeTask(intent.title, intent.due);
    state.tasks.push(t);
    return intent.due ? `Got it. I'll remind you to ${lower(t.title)} ${core.sayWhen(t.due, now)}.` : `Added ${lower(t.title)} to your list.`;
  }
  if (intent.type === 'brief') return core.briefing(state.tasks, now, { withGreeting: false });
  if (intent.type === 'complete_task') {
    const t = core.findTask(state.tasks, intent.match);
    if (!t) return "I couldn't find that one on your list.";
    t.done = true; t.doneAt = Date.now();
    return `Nice. ${t.title} is done.`;
  }
  if (intent.type === 'time') return `It's ${now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}.`;
  if (intent.type === 'lock') return '__lock__';
  return 'Done.';
}
const lower = s => s ? s[0].toLowerCase() + s.slice(1) : s;

function applyActions(actions) {
  for (const a of actions) {
    if (a.type === 'add_task' && a.title) {
      const due = a.due ? Date.parse(a.due) : NaN;
      state.tasks.push(core.makeTask(String(a.title).slice(0, 160), Number.isFinite(due) ? due : null));
    } else if (a.type === 'complete_task') {
      const t = state.tasks.find(x => x.id === a.id); if (t) { t.done = true; t.doneAt = Date.now(); }
    } else if (a.type === 'delete_task') {
      state.tasks = state.tasks.filter(x => x.id !== a.id);
    } else if (a.type === 'remember' && a.fact) {
      state.facts = [...(state.facts || []), String(a.fact).slice(0, 240)].slice(-60);
    }
  }
}

// ---------------- Face ID confirm card ----------------
let confirmResolve = null;
function askConfirm(why) {
  $('#cq').textContent = why;
  $('#cs').textContent = "Confirm it's you with Face ID or Touch ID and I'll carry on. I'll learn this version of your voice.";
  $('#confirm').classList.add('on');
  setStatus('Confirm it\'s you', 'warn');
  return new Promise(r => { confirmResolve = r; });
}
function hideConfirm() { $('#confirm').classList.remove('on'); }
$('#cYes').onclick = async () => {
  hideConfirm();
  try { await vault.confirm(); confirmResolve?.(true); } catch { confirmResolve?.(false); }
  confirmResolve = null;
};
$('#cNo').onclick = () => { hideConfirm(); confirmResolve?.(false); confirmResolve = null; };

// ---------------- Reminders while open ----------------
setInterval(async () => {
  if (!state || mode === 'locked') return;
  const due = core.dueNow(state.tasks);
  if (due.length && (mode === 'idle' || mode === 'denied')) {
    due.forEach(t => { t.remindedAt = Date.now(); });
    await persist();
    speak(`Hemi, heads up: ${due.map(t => lower(t.title)).join(', and ')}.`);
    renderTasks();
  }
  if (Date.now() - lastActive > 15 * 60000 && mode === 'idle') lock();
}, 20000);

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); session?.stop(); mouth.stop(); }
  else if (hiddenAt && Date.now() - hiddenAt > 2 * 60000 && mode !== 'locked') lock();
});

// ---------------- Controls ----------------
$('#orbBtn').addEventListener('click', () => {
  if (mode === 'locked') return unlock();
  if (mode === 'listening') return session?.stop();
  if (mode === 'speaking') { mouth.stop(); setMode('idle'); setStatus('Ready'); return; }
  if (mode === 'idle' || mode === 'denied') { mouth.prime(); startListening(); }
});
let spaceDown = false;
addEventListener('keydown', e => {
  if (e.code !== 'Space' || e.repeat || /INPUT|SELECT|TEXTAREA|BUTTON/.test(document.activeElement?.tagName)) return;
  e.preventDefault();
  if (mode === 'locked') { unlock(); return; }
  spaceDown = true; startListening();
});
addEventListener('keyup', e => { if (e.code === 'Space' && spaceDown) { spaceDown = false; if (mode === 'listening') setTimeout(() => session?.stop(), 250); } });
$('#btnLock').onclick = () => lock(true);

// ---------------- Sheets ----------------
function openSheet(id) { closeSheets(); $(id).classList.add('open'); $('#scrim').classList.add('on'); lastActive = Date.now(); }
function closeSheets() { document.querySelectorAll('.sheet').forEach(s => s.classList.remove('open')); $('#scrim').classList.remove('on'); }
$('#scrim').onclick = closeSheets;
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheets(); });
$('#btnTasks').onclick = () => { renderTasks(); openSheet('#tasksSheet'); };
$('#btnSettings').onclick = () => { renderSettings(); openSheet('#settingsSheet'); };

function renderTasks() {
  if (!state) return;
  const box = $('#taskList');
  const now = new Date();
  const sorted = [...state.tasks].sort((a, b) => (a.done - b.done) || ((a.due || 9e15) - (b.due || 9e15)));
  box.innerHTML = sorted.length ? '' : '<div class="empty">Nothing yet. Try saying “remind me to send the Mets application Friday at 5.”</div>';
  for (const t of sorted.slice(0, 60)) {
    const row = document.createElement('div');
    row.className = `task${t.done ? ' done' : ''}`;
    const late = !t.done && t.due && t.due < now.getTime();
    row.innerHTML = `<button class="check" aria-label="Mark done"></button><div><div class="t"></div><div class="when${late ? ' late' : ''}"></div></div><button class="del" aria-label="Remove">Remove</button>`;
    row.querySelector('.t').textContent = t.title;
    row.querySelector('.when').textContent = t.due ? (late ? 'Was due ' : 'Due ') + core.sayWhen(t.due, now) : 'No date';
    row.querySelector('.check').onclick = async () => { t.done = !t.done; await persist(); renderTasks(); };
    row.querySelector('.del').onclick = async () => { state.tasks = state.tasks.filter(x => x !== t); await persist(); renderTasks(); };
    box.appendChild(row);
  }
}
$('#addTask').onsubmit = async e => {
  e.preventDefault();
  const v = $('#newTask').value.trim(); if (!v) return;
  const { due, rest } = core.parseDue(v);
  state.tasks.push(core.makeTask(rest || v, due)); $('#newTask').value = '';
  await persist(); renderTasks();
};

function renderSettings() {
  const s = state.settings;
  const pick = $('#voicePick'); pick.innerHTML = '';
  for (const v of mouth.listVoices()) { const o = document.createElement('option'); o.value = v.name; o.textContent = `${v.name} · ${v.lang}`; pick.appendChild(o); }
  pick.value = s.voiceName;
  $('#langPick').value = s.lang;
  $('#sttPick').value = s.stt || 'auto';
  $('#brainPick').value = s.brain;
  $('#geminiKey').value = s.geminiKey ? '••••••••••••' : '';
  $('#ollamaUrl').value = s.ollamaUrl || '';
  $('#geminiRow').hidden = s.brain !== 'gemini'; $('#ollamaRow').hidden = s.brain !== 'ollama';
  const live = core.liveSamples(state.profile).length;
  $('#voiceInfo').textContent = `${state.profile.base.length} taught, ${live - state.profile.base.length} learnt`;
  $('#lastScore').textContent = state.lastScore == null ? '–' : `${Math.round(state.lastScore * 100)}% (needs ${Math.round(core.VOICE.ACCEPT * 100)}%)`;
  $('#encInfo').textContent = vault.usesPasskeyKey() ? 'Key from your passkey' : 'Device key, Face ID gate';
}
$('#voicePick').onchange = async e => { state.settings.voiceName = mouth.useVoice(e.target.value); await persist(); };
$('#voiceTest').onclick = () => mouth.say("Hi Hemi. I'm Tamil. Let's get to work.");
$('#langPick').onchange = async e => { state.settings.lang = e.target.value; await persist(); };
$('#sttPick').onchange = async e => { state.settings.stt = e.target.value; await persist(); if (e.target.value === 'private') { toast('Getting the on-device transcriber ready'); vp.warmUpTranscriber().then(() => toast('On-device transcriber ready')).catch(() => toast('Transcriber could not load')); } };
$('#brainPick').onchange = async e => { state.settings.brain = e.target.value; await persist(); renderSettings(); };
$('#geminiKey').onchange = async e => { const v = e.target.value.trim(); if (v && !v.startsWith('•')) { state.settings.geminiKey = v; state.settings.brain = 'gemini'; await persist(); toast(`Brain: ${brainName(state.settings)}`); } };
$('#ollamaUrl').onchange = async e => { state.settings.ollamaUrl = e.target.value.trim(); await persist(); };
$('#addSamples').onclick = () => { closeSheets(); teachVoice({ more: true }); };
$('#resetAll').onclick = async () => {
  if (!confirm('Erase Tamil, your voiceprint, list and keys from this device?')) return;
  lock(); await vault.reset(); location.reload();
};

// ---------------- Onboarding ----------------
const PHRASES = [
  "Tamil, what's on my plate today?",
  'Remind me to send the Mets application tomorrow at nine.',
  'Hey Tamil, how did the Dodgers do last night?',
  "I'm Hemi. Open the next batter model and run the numbers.",
  'Tamil, push my practice to the evening and lock everything down.',
  'Read me my reminders, then tell me one thing I should do for my career this week.',
];
function dots(n) { [...$('#obDots').children].forEach((d, i) => d.classList.toggle('on', i === n)); }
function ob(html) { $('#obBody').innerHTML = html; $('#onboard').classList.add('on'); }

async function onboarding() {
  dots(0);
  const can = await vault.passkeysAvailable();
  ob(`<div class="mini-orb"></div><h1 id="obTitle">I'm Tamil.</h1>
    <p>Your voice assistant, locked to you twice: Face ID or Touch ID opens me, and I only answer to your voice.</p>
    ${can ? '' : '<p class="fine" style="margin-top:14px;color:var(--gold)">This browser can\'t use Face ID or Touch ID here. On iPhone use Safari; on Mac use Safari or Chrome.</p>'}
    <button class="btn primary" id="obGo" ${can ? '' : 'disabled'}>Lock Tamil to me</button>
    <p class="fine">Your voiceprint, list and keys are encrypted and stay on this device.</p>`);
  vp.warmUp().catch(() => {}); // start the ~100 MB model download while he sets up the passkey
  $('#obGo').onclick = async () => {
    mouth.prime();
    try {
      const { prf } = await vault.setUp();
      state = defaults();
      await persist();
      toast(prf ? 'Locked with your passkey' : 'Locked with Face ID on this device');
      teachVoice({});
    } catch (e) { toast(e.name === 'NotAllowedError' ? 'Cancelled' : e.message); }
  };
}

async function teachVoice({ more = false, count = 0 }) {
  dots(1);
  const target = count || (more ? 4 : PHRASES.length);
  const samples = [];
  const draw = (i, note = '') => ob(`<h1 id="obTitle">${more ? 'Refresh your voice' : 'Teach me your voice'}</h1>
    <p>${note || 'Read each line out loud, like you would talk to me. A quiet room works best.'}</p>
    <div class="phrase" id="phrase">“${PHRASES[i % PHRASES.length]}”</div>
    <div class="meter">${Array.from({ length: target }, (_, k) => `<i class="${k < samples.length ? 'ok' : k === samples.length ? 'now' : ''}"></i>`).join('')}</div>
    <div class="progress" id="dl" ${vp.voiceState() === 'ready' ? 'hidden' : ''}><b></b></div>
    <button class="btn primary" id="rec">Tap, then read</button>
    <p class="fine" id="obFine">${vp.voiceState() === 'ready' ? '' : 'Getting the voice engine ready (about 100 MB, once).'}</p>`);
  vp.onLoadProgress(p => { const b = document.querySelector('#dl b'); if (b && p.file?.endsWith('.onnx')) b.style.width = `${Math.round(p.loaded / p.total * 100)}%`; });

  let i = 0;
  draw(i);
  const recOne = async () => {
    const btn = $('#rec'); btn.disabled = true; btn.textContent = 'Listening…';
    const mini = document.querySelector('.mini-orb');
    let res;
    try { res = await ear.listen({ transcribe: false, silenceSec: 1.0, waitSec: 8 }).done; }
    catch (e) { toast(e.message); draw(i); $('#rec').onclick = recOne; return; }
    if (res.speechSec < 1.2) { draw(i, "That was a bit short. Try the whole line."); $('#rec').onclick = recOne; return; }
    btn.textContent = vp.voiceState() === 'ready' ? 'Learning…' : 'Waiting for the voice engine…';
    try {
      const emb = await vp.embed(res.pcm);
      samples.push({ v: emb, at: Date.now() });
    } catch (e) { draw(i, 'The voice engine could not start: ' + e.message); $('#rec').onclick = recOne; return; }
    i++;
    if (samples.length < target) { draw(i); $('#rec').onclick = recOne; return; }
    ear.closeMic();
    state.profile = more
      ? { ...state.profile, base: [...state.profile.base, ...samples].slice(-12), enrolledAt: Date.now() }
      : { ...core.newProfile(), base: samples, enrolledAt: Date.now() };
    const q = core.enrolmentQuality(state.profile);
    await persist();
    if (!q.ok && !more) {
      ob(`<h1 id="obTitle">Almost there</h1><p>Your samples varied more than I'd like (${Math.round(q.median * 100)}%). Two more lines in a quiet spot will make me sharper.</p>
        <div class="btns" style="max-width:360px;margin:28px auto 0"><button class="btn ghost" id="skip">Continue</button><button class="btn primary" id="again" style="width:auto">Add two</button></div>`);
      $('#again').onclick = () => teachVoice({ more: true, count: 2 });
      $('#skip').onclick = pickVoice;
      return;
    }
    more && mode !== 'locked' ? finish('Voice refreshed.') : pickVoice();
  };
  $('#rec').onclick = recOne;
}

async function pickVoice() {
  dots(2);
  await mouth.loadVoices();
  state.settings.voiceName = mouth.useVoice(state.settings.voiceName);
  const opts = mouth.listVoices().slice(0, 40).map(v => `<option value="${v.name.replace(/"/g, '&quot;')}">${v.name} · ${v.lang}</option>`).join('');
  ob(`<h1 id="obTitle">Pick my voice</h1><p>These are the free voices already on your device. I picked the best one I found.</p>
    <div style="max-width:360px;margin:24px auto 0"><select id="obVoice" aria-label="Tamil's voice">${opts}</select></div>
    <div class="btns" style="max-width:360px;margin:12px auto 0"><button class="btn ghost" id="hear">Hear it</button><button class="btn primary" id="next" style="width:auto">Use this voice</button></div>
    <p class="fine">For a richer voice, download a Premium English voice in Settings › Accessibility › Spoken Content › Voices. You can switch any time.</p>`);
  $('#obVoice').value = state.settings.voiceName;
  $('#obVoice').onchange = e => { state.settings.voiceName = mouth.useVoice(e.target.value); };
  $('#hear').onclick = () => mouth.say("Hi Hemi. I'm Tamil, and I've got your back.");
  $('#next').onclick = async () => { await persist(); pickBrain(); };
}

function pickBrain() {
  dots(3);
  ob(`<h1 id="obTitle">Give me a brain</h1><p>Paste a free Gemini key and I can answer anything. Skip it and I'll still run your list and reminders.</p>
    <div style="max-width:360px;margin:24px auto 0"><input type="password" id="obKey" placeholder="Gemini API key (optional)" autocomplete="off" aria-label="Gemini API key"></div>
    <div class="btns" style="max-width:360px;margin:12px auto 0"><button class="btn ghost" id="skip">Skip for now</button><button class="btn primary" id="done" style="width:auto">Save</button></div>
    <p class="fine">Free key: aistudio.google.com › Get API key. It's stored encrypted on this device only.</p>`);
  const go = async key => {
    if (key) { state.settings.geminiKey = key; state.settings.brain = 'gemini'; } else state.settings.brain = 'offline';
    await persist(); finish();
  };
  $('#skip').onclick = () => go('');
  $('#done').onclick = () => go($('#obKey').value.trim());
}

function finish(msg) {
  $('#onboard').classList.remove('on');
  setMode('idle'); setStatus('Ready');
  const line = msg || "All set, Hemi. I'm locked to you now. Tap me whenever you need something.";
  speak(line);
}

// ---------------- Self-test (model check with public sample voices) ----------------
async function selfTest() {
  document.body.insertAdjacentHTML('beforeend', '<pre class="log" id="log" style="position:fixed;inset:70px 16px auto;z-index:50;background:#14060F;padding:14px;border-radius:12px"></pre>');
  const log = m => { $('#log').textContent += m + '\n'; console.log('[selftest]', m); };
  try {
    log('Loading voice engine…');
    vp.onLoadProgress(p => { if (p.file?.endsWith('.onnx') && p.loaded === p.total) log(`downloaded ${p.file} ${(p.total / 1e6).toFixed(0)} MB`); });
    const t0 = performance.now(); await vp.warmUp(); log(`engine ready in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
    const base = 'https://huggingface.co/datasets/Xenova/transformers.js-docs/resolve/main/sv_speaker';
    const ac = new AudioContext();
    const load = async n => {
      const buf = await ac.decodeAudioData(await (await fetch(`${base}-${n}.wav`)).arrayBuffer());
      const off = new OfflineAudioContext(1, Math.ceil(buf.duration * 16000), 16000);
      const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
      return (await off.startRendering()).getChannelData(0);
    };
    const names = ['1_1', '1_2', '2_1', '2_2'];
    const embs = {};
    for (const n of names) { const t = performance.now(); embs[n] = await vp.embed(await load(n)); log(`embedded speaker-${n} in ${((performance.now() - t) / 1000).toFixed(2)} s`); }
    const same1 = core.cosine(embs['1_1'], embs['1_2']), same2 = core.cosine(embs['2_1'], embs['2_2']);
    const diff = core.cosine(embs['1_2'], embs['2_1']);
    log(`same speaker: ${same1.toFixed(3)}, ${same2.toFixed(3)} | different: ${diff.toFixed(3)}`);
    const prof = { base: [{ v: embs['1_1'], at: Date.now() }], recent: [] };
    const pass = same1 > core.VOICE.ACCEPT && same2 > core.VOICE.ACCEPT && diff < core.VOICE.ACCEPT
      && core.decide(core.scoreVoice(embs['1_2'], prof), 3) === 'accept' && core.decide(core.scoreVoice(embs['2_1'], prof), 3) === 'confirm';
    log('Loading on-device transcriber…');
    let t1 = performance.now();
    const words = await vp.transcribe(await (async () => {
      const buf = await ac.decodeAudioData(await (await fetch('https://huggingface.co/datasets/Xenova/transformers.js-docs/resolve/main/jfk.wav')).arrayBuffer());
      const off = new OfflineAudioContext(1, Math.ceil(buf.duration * 16000), 16000);
      const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
      return (await off.startRendering()).getChannelData(0);
    })());
    log(`transcribed in ${((performance.now() - t1) / 1000).toFixed(1)} s: "${words}"`);
    const asrOk = /ask not what your country/i.test(words);
    log(pass && asrOk ? 'SELFTEST PASS' : `SELFTEST FAIL (voice ${pass}, words ${asrOk})`);
    document.title = pass && asrOk ? 'Tamil selftest PASS' : 'Tamil selftest FAIL';
  } catch (e) { log('SELFTEST ERROR ' + e.message); document.title = 'Tamil selftest ERROR'; }
}

// ---------------- Boot ----------------
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
requestAnimationFrame(drawOrb);
setMode('locked');
mouth.loadVoices();
if (params.has('selftest')) selfTest();
else if (!vault.isSetUp()) onboarding();
else setStatus('Locked');
