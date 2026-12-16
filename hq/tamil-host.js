// Tamil, host of Cric Secrets HQ: a Jarvis-style assistant visitors can talk to.
// Drop-in: <script type="module" src="./tamil-host.js"></script>
// - Chat by text or voice (browser speech recognition), answers out loud with the visitor's own device voice (free).
// - Between conversations Tamil keeps the floor moving: motivation and roadmap reminders during work hours (New York time).
// - Tells Hemi when someone enters (city level, through /api/tamil).
// For the 3D office: listen to `tamil:state` on window ({ state: 'idle'|'listening'|'thinking'|'speaking'|'caption', level })
// to animate Tamil's figure, and call window.TamilHost.open() when visitors click Tamil.

const API = '/api/tamil';
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const synth = window.speechSynthesis;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const MOTIVATE = [
  'Team, one honest test beats ten confident guesses. Run the baseline first.',
  'Every ball is a decision. Make today\'s count.',
  'Ship small, ship today. Polish is a habit, not a phase.',
  'Athlete first, always. If it doesn\'t help a player decide better, it waits.',
  'Hard work beats talent when talent doesn\'t work hard. Back to the nets, everyone.',
  'Learn it. Build it. Then show it.',
  'Good analysts ask one more question before they answer. Ask it.',
];
const AFTER_HOURS = [
  'The floor is quiet. Rest is part of the training plan.',
  'After hours in New York. The best builders recover, then come back sharper.',
];

let deadlines = [];
let voiceOn = localStorage.getItem('tamil.voice') === 'on';
let voice = null;
let history = [];
let busy = false;
let lastTouch = Date.now();

function emit(state, extra = {}) { window.dispatchEvent(new CustomEvent('tamil:state', { detail: { state, ...extra } })); }

// ---------- voice out ----------
function pickVoice() {
  const vs = (synth?.getVoices() || []).filter(v => /^en/i.test(v.lang));
  const rank = v => (/premium/i.test(v.name) ? 6 : 0) + (/enhanced|neural|natural/i.test(v.name) ? 4 : 0) + (/en[-_]GB/i.test(v.lang) ? 2 : 0)
    + (/daniel|arthur|oliver|jamie|google uk english male|aaron|evan/i.test(v.name) ? 2 : 0)
    - (/bells|boing|bubbles|cellos|whisper|zarvox|organ|trinoids|wobble|bad news|good news|jester|superstar|albert|fred|junior|ralph|kathy|grandma|grandpa/i.test(v.name) ? 30 : 0);
  voice = vs.sort((a, b) => rank(b) - rank(a))[0] || null;
}
if (synth) { pickVoice(); synth.onvoiceschanged = pickVoice; }

// Tamil's set lines are recorded in Hemi's own voice (cloned with his approval; files in /hq/voice/).
// Live chat answers use the visitor's device voice.
let CLIPS = {}; // text -> clip id, from /hq/voice/clips.json (every line Tamil says, in Hemi's voice)
fetch('/hq/voice/clips.json').then(r => r.ok ? r.json() : {}).then(m => { CLIPS = m || {}; }).catch(() => {});
// One audio element, reused for every clip. iPhone and Android only let a page play sound after a tap,
// and they remember that per element, so the first tap anywhere unlocks this one for the whole visit.
const player = new Audio();
player.preload = 'auto';
let unlocked = false, playing = null;
function unlock() {
  if (unlocked) return;
  unlocked = true;
  if (playing) return; // a clip is already starting from this tap
  player.muted = true;
  player.src = '/hq/voice/host-welcome.mp3';
  player.play().then(() => { if (!playing) player.pause(); player.muted = false; }).catch(() => { player.muted = false; unlocked = false; });
}
['pointerdown', 'touchend', 'keydown'].forEach(ev => window.addEventListener(ev, unlock, { capture: true, passive: true }));

function playClip(id) {
  return new Promise(resolve => {
    if (playing) playing(false);
    let pulse = 0, settled = false;
    const done = ok => { if (settled) return; settled = true; clearInterval(pulse); if (bgmOn) bgmLevel(BGM_LOW, 0.8); player.onplay = player.onended = player.onerror = null; if (playing === done) playing = null; emit('idle'); resolve(ok); };
    playing = done;
    player.pause();
    player.muted = false;
    player.onplay = () => { if (bgmOn) bgmLevel(BGM_DUCK); emit('speaking'); clearInterval(pulse); pulse = setInterval(() => emit('speaking', { level: 0.35 + Math.random() * 0.55 }), 120); };
    player.onended = () => done(true);
    player.onerror = () => done(false);
    player.src = `/hq/voice/${id}.mp3`;
    player.play().catch(() => done(false));
  });
}
function stopClip() { player.pause(); if (playing) playing(false); }

// Tour music: a quiet song under Hemi's voice while the office tour runs. TamilHost.music(true) at tour start,
// music(false) at the end. It sits low (30%) between lines and dips (10%) while Tamil speaks, so the voice
// stays clear. Beat map: /hq/audio/tour-bgm.json (drops and calm parts); TamilHost.musicTime() gives the song's clock. iPhones ignore an audio element's volume, so the level runs through Web Audio, unlocked on the first tap.
const BGM_SRC = '/hq/audio/tour-bgm.mp3', BGM_LOW = 0.3, BGM_DUCK = 0.1;
let bgm = null, bgmCtx = null, bgmGain = null, bgmOn = false;
function bgmLevel(v, secs = 0.35) {
  if (bgmGain) { const t = bgmCtx.currentTime; bgmGain.gain.cancelScheduledValues(t); bgmGain.gain.setTargetAtTime(v, t, secs / 3); }
  else if (bgm) bgm.volume = v;
}
function music(on) {
  bgmOn = !!on && localStorage.getItem('tamil.voice') !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!bgmOn) { if (bgm) { bgmLevel(0, 0.8); setTimeout(() => { if (!bgmOn) bgm.pause(); }, 900); } return; }
  if (!bgm) {
    bgm = new Audio(BGM_SRC); bgm.loop = false; bgm.preload = 'auto'; bgm.crossOrigin = 'anonymous';
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      bgmCtx = new AC(); bgmGain = bgmCtx.createGain(); bgmGain.gain.value = 0;
      bgmCtx.createMediaElementSource(bgm).connect(bgmGain).connect(bgmCtx.destination);
    } catch { bgmCtx = bgmGain = null; bgm.volume = 0; }
    bgm.onerror = () => { bgmOn = false; };
  }
  bgmCtx?.resume?.();
  if (bgm.ended || bgm.paused && bgm.currentTime > 0) bgm.currentTime = 0;
  bgm.play().then(() => bgmLevel(playing ? BGM_DUCK : BGM_LOW, 1.2)).catch(() => {});
}
// The song's clock in seconds, for steps timed to its beats; -1 while it isn't playing.
function musicTime() { return bgm && bgmOn && !bgm.paused ? bgm.currentTime : -1; }
document.addEventListener('visibilitychange', () => { if (bgm && bgmOn) document.hidden ? bgm.pause() : bgm.play().catch(() => {}); });

// The office tour calls this for each story beat: TamilHost.narrate('story-03') or narrate(text).
// Resolves true when the line has finished playing, false if it couldn't play (muted, no tap yet, missing clip),
// so the tour can wait for the voice or carry on with captions only.
async function narrate(idOrText) {
  if (localStorage.getItem('tamil.voice') === 'off') return false;
  const id = CLIPS[idOrText] || (Object.values(CLIPS).includes(idOrText) ? idOrText : null);
  if (!id) return false;
  synth?.cancel();
  return playClip(id);
}

async function speak(text) {
  if (voiceOn && text && CLIPS[text]) { synth?.cancel(); if (await playClip(CLIPS[text])) return; }
  return new Promise(resolve => {
    if (!voiceOn || !synth || !text) return resolve();
    synth.cancel();
    const parts = text.match(/[^.!?]+[.!?]*\s*/g) || [text];
    emit('speaking');
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p.trim());
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-GB';
      u.rate = 1; u.pitch = 0.95;
      u.onboundary = () => emit('speaking', { level: 0.4 + Math.random() * 0.5 });
      if (i === parts.length - 1) u.onend = u.onerror = () => { emit('idle'); resolve(); };
      synth.speak(u);
    });
  });
}

// ---------- UI (shadow DOM, so office styles and ours never collide) ----------
const host = document.createElement('div');
host.id = 'tamil-host';
document.body.appendChild(host);
const root = host.attachShadow({ mode: 'open' });
root.innerHTML = `<style>
:host{all:initial}
[hidden]{display:none!important}
*{box-sizing:border-box;font-family:Manrope,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
.wrap{position:fixed;left:50%;bottom:calc(58px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:30;display:flex;flex-direction:column;align-items:center;gap:10px;pointer-events:none;transition:opacity .4s,visibility 0s}
.wrap.away{opacity:1;visibility:visible}
.wrap.away .pill,.wrap.away .cap,.wrap.away .panel{opacity:0;visibility:hidden;transition:opacity .3s,visibility 0s .3s}
@media (max-width:820px){
  .wrap{left:auto;right:12px;transform:none;align-items:flex-end;bottom:calc(88px + env(safe-area-inset-bottom))}
  .wrap.away{bottom:calc(30vh + 30px)}
  .mute{right:12px;top:calc(12px + env(safe-area-inset-top));bottom:auto}
  .pill{width:52px;height:52px;padding:0;justify-content:center}.pill .k,.pill .lbl{display:none}.pill .orb{width:36px;height:36px}
  .cap{max-width:calc(100vw - 88px);text-align:left}
  .wrap.open{left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));align-items:stretch}.panel{width:auto;max-height:75dvh}
}
.cap{max-width:min(520px,calc(100vw - 32px));padding:10px 16px;border-radius:16px;background:rgba(20,6,16,.78);border:1px solid rgba(255,200,190,.16);color:#FFF3EA;font-size:14.5px;line-height:1.45;
  backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);opacity:0;transform:translateY(6px);transition:opacity .45s cubic-bezier(.23,1,.32,1),transform .45s cubic-bezier(.23,1,.32,1);text-align:center}
.cap.on{opacity:1;transform:none}
.cap b{display:block;font:500 10px/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.16em;color:#FFC857;margin-bottom:5px;text-transform:uppercase}
.pill{pointer-events:auto;display:flex;align-items:center;gap:10px;height:48px;padding:0 18px 0 8px;border-radius:24px;border:1px solid rgba(255,200,190,.18);background:rgba(20,6,16,.82);color:#FFF3EA;cursor:pointer;
  backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);font-size:14px;font-weight:600;transition:transform .25s cubic-bezier(.23,1,.32,1)}
.pill:active{transform:scale(.96)}
.mute{position:fixed;right:20px;bottom:calc(24px + env(safe-area-inset-bottom));pointer-events:auto;width:44px;height:44px;border-radius:22px;border:1px solid rgba(255,200,190,.18);background:rgba(20,6,16,.82);color:#FFF3EA;cursor:pointer;display:grid;place-items:center;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
.mute[aria-pressed=true]{color:#8E6F78}
.pill span.k{color:#C99AA6;font-weight:500}
.orb{width:32px;height:32px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFD98A,#FF3D7F 48%,#4A0C32 85%);box-shadow:0 0 18px rgba(255,61,127,.55);animation:breathe 3.6s ease-in-out infinite;flex:none}
.orb.talk{animation:talk .5s ease-in-out infinite alternate}.orb.listen{background:radial-gradient(circle at 35% 30%,#C9FFF8,#2EC4B6 50%,#0B3A36 88%);box-shadow:0 0 18px rgba(46,196,182,.6)}
@keyframes breathe{50%{transform:scale(1.07)}}@keyframes talk{to{transform:scale(1.16)}}
.panel{pointer-events:auto;width:min(420px,calc(100vw - 24px));max-height:min(560px,70dvh);display:none;flex-direction:column;border-radius:22px;border:1px solid rgba(255,200,190,.16);
  background:rgba(20,6,16,.9);backdrop-filter:blur(22px) saturate(1.3);-webkit-backdrop-filter:blur(22px) saturate(1.3);color:#FFF3EA;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.45)}
.open .panel{display:flex}.open .pill{display:none}
.head{display:flex;align-items:center;gap:10px;padding:14px 14px 12px 16px;border-bottom:1px solid rgba(255,200,190,.1)}
.head .t{flex:1}.head .t div{font-weight:700}.head .t small{color:#C99AA6;font-size:12px}
.ib{width:36px;height:36px;border-radius:18px;border:0;background:rgba(255,255,255,.06);color:#FFF3EA;cursor:pointer;display:grid;place-items:center}
.ib[aria-pressed=true]{background:#FFC857;color:#14060F}
.ib svg{width:18px;height:18px}
.log{flex:1;overflow:auto;padding:14px 16px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}
.m{max-width:86%;padding:9px 13px;border-radius:16px;font-size:14.5px;line-height:1.45;white-space:pre-wrap}
.m.t{background:rgba(255,255,255,.06);align-self:flex-start;border-bottom-left-radius:6px}
.m.u{background:#FFF3EA;color:#14060F;align-self:flex-end;border-bottom-right-radius:6px}
.m.dots{color:#C99AA6}
.chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 10px}
.chips button{border:1px solid rgba(255,200,190,.18);background:none;color:#EFD3CF;border-radius:14px;padding:6px 11px;font-size:12.5px;cursor:pointer}
form{display:flex;gap:8px;padding:10px 12px 12px;border-top:1px solid rgba(255,200,190,.1)}
input{flex:1;min-width:0;height:42px;border-radius:21px;border:1px solid rgba(255,200,190,.16);background:rgba(255,255,255,.05);color:#FFF3EA;padding:0 15px;font-size:16px;outline:none}
input:focus{border-color:#FFC857}
.send{width:42px;height:42px;border-radius:21px;border:0;background:#FFF3EA;color:#14060F;cursor:pointer;display:grid;place-items:center;flex:none}
.fine{font-size:11px;color:#8E6F78;padding:0 16px 10px}
:focus-visible{outline:2px solid #FFC857;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.orb{animation:none!important}.cap{transition:none}}
</style>
<button class="mute" id="mute" hidden aria-label="Mute Tamil's narration" aria-pressed="false"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg></button>
<div class="wrap" id="wrap">
  <div class="cap" id="cap" role="status" aria-live="polite"></div>
  <div class="panel" role="dialog" aria-label="Talk to Tamil">
    <div class="head"><div class="orb" id="orb2"></div><div class="t"><div>Tamil</div><small>CEO, Cric Secrets · AI</small></div>
      <button class="ib" id="vo" aria-label="Tamil's voice" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg></button>
      <button class="ib" id="x" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="log" id="log" aria-live="polite"></div>
    <div class="chips" id="chips"><button>Who is Hemi?</button><button>What are you building?</button><button>I'd like to hire Hemi</button></div>
    <form id="f"><input id="q" placeholder="Ask Tamil anything" autocomplete="off" aria-label="Message Tamil" maxlength="400">
      <button type="button" class="ib" id="mic" aria-label="Talk to Tamil" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>
      <button class="send" aria-label="Send"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>
    <div class="fine">Tamil is an AI. It lets Hemi know someone visited (city only) and passes on notes you ask it to.</div>
  </div>
  <button class="pill" id="pill" aria-label="Talk to Tamil, the AI CEO"><span class="orb" id="orb1"></span><span class="lbl">Tamil</span> <span class="k">· Ask me anything</span></button>
</div>`;
const $ = s => root.getElementById(s);
const wrap = $('wrap');

function setOrb(cls) { ['orb1', 'orb2'].forEach(id => { $(id).className = `orb ${cls || ''}`; }); }
window.addEventListener('tamil:state', e => setOrb(e.detail.state === 'speaking' ? 'talk' : e.detail.state === 'listening' ? 'listen' : ''));

function add(role, text) {
  const d = document.createElement('div');
  d.className = `m ${role === 'user' ? 'u' : 't'}`;
  d.textContent = text;
  $('log').appendChild(d);
  $('log').scrollTop = $('log').scrollHeight;
  return d;
}

let capTimer;
function caption(text, label = 'Tamil · CEO') {
  if (wrap.classList.contains('away')) return;
  const c = $('cap');
  c.innerHTML = '<b></b><span></span>';
  c.querySelector('b').textContent = label;
  c.querySelector('span').textContent = text;
  c.classList.add('on');
  emit('caption', { text });
  clearTimeout(capTimer);
  capTimer = setTimeout(() => c.classList.remove('on'), Math.max(5000, text.length * 70));
  speak(text);
}

function setVoice(on) {
  voiceOn = on;
  localStorage.setItem('tamil.voice', on ? 'on' : 'off');
  $('vo').setAttribute('aria-pressed', String(on));
  if (!on) { synth?.cancel(); stopClip(); music(false); }
}

function open() {
  lastTouch = Date.now();
  wrap.classList.add('open');
  $('cap').classList.remove('on');
  if (localStorage.getItem('tamil.voice') === null) setVoice(true); // first open is a tap, so the voice may play
  else $('vo').setAttribute('aria-pressed', String(voiceOn));
  if (!$('log').children.length) {
    const hi = 'Vanakkam! In Tamil that means welcome. I\'m Tamil, the CEO of Cric Secrets. Ask me about Hemi, the team, or what we\'re building.';
    add('tamil', hi); history.push({ role: 'tamil', text: hi }); speak(hi);
  }
  setTimeout(() => $('q').focus(), 50);
}
function close() { wrap.classList.remove('open'); synth?.cancel(); stopClip(); emit('idle'); }

async function ask(text) {
  text = String(text || '').trim().slice(0, 400);
  if (!text || busy) return;
  busy = true; lastTouch = Date.now();
  $('chips').hidden = true;
  add('user', text); history.push({ role: 'user', text });
  const wait = add('tamil', '…'); wait.classList.add('dots');
  emit('thinking');
  let say;
  try {
    const res = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'chat', messages: history.slice(-8) }) });
    say = (await res.json()).say;
  } catch { say = null; }
  say = say || 'My line dropped for a second. Ask me again?';
  wait.classList.remove('dots'); wait.textContent = say;
  history.push({ role: 'tamil', text: say });
  history = history.slice(-12);
  busy = false;
  await speak(say);
  emit('idle');
}

$('pill').onclick = open;
$('x').onclick = close;
$('vo').onclick = () => setVoice(!voiceOn);
$('f').onsubmit = e => { e.preventDefault(); const v = $('q').value; $('q').value = ''; ask(v); };
$('chips').addEventListener('click', e => { if (e.target.tagName === 'BUTTON') ask(e.target.textContent); });
root.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

// ---------- voice in ----------
if (SR) {
  $('mic').hidden = false;
  let rec = null;
  $('mic').onclick = () => {
    if (rec) { rec.stop(); return; }
    synth?.cancel();
    rec = new SR(); rec.lang = 'en-US'; rec.interimResults = true;
    $('mic').setAttribute('aria-pressed', 'true'); emit('listening');
    let text = '';
    rec.onresult = e => { text = [...e.results].map(r => r[0].transcript).join(''); $('q').value = text; };
    rec.onend = () => { $('mic').setAttribute('aria-pressed', 'false'); rec = null; emit('idle'); if (text.trim()) { $('q').value = ''; ask(text); } };
    rec.onerror = () => { $('mic').setAttribute('aria-pressed', 'false'); rec = null; emit('idle'); };
    rec.start();
  };
}

// ---------- the floor: motivation and roadmap reminders ----------
function nyNow() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', hour12: false }).formatToParts(new Date()).map(p => [p.type, p.value]));
  return { day: parts.weekday, hour: Number(parts.hour) % 24 };
}
const isWorkTime = () => { const { day, hour } = nyNow(); return !/Sat|Sun/.test(day) && hour >= 9 && hour < 18; };

function deadlineLine() {
  const now = Date.now();
  const dated = deadlines.filter(d => d.due && Date.parse(d.due) > now).sort((a, b) => Date.parse(a.due) - Date.parse(b.due));
  if (dated.length) {
    const d = dated[0];
    const days = Math.ceil((Date.parse(d.due) - now) / 86400000);
    return `Team, ${days === 1 ? 'one day' : `${days} days`} to ${d.title}. ${d.push || 'Keep shipping.'}`;
  }
  const current = deadlines.find(d => d.status === 'now');
  return current ? `Team, we're on ${current.title}: ${current.what}. ${current.push || 'Let\'s get it over the line.'}` : null;
}

let beat = 0;
function ambient() {
  if (document.hidden || wrap.classList.contains('open') || Date.now() - lastTouch < 45000) return;
  beat++;
  let line;
  if (!isWorkTime()) line = AFTER_HOURS[beat % AFTER_HOURS.length];
  else line = beat % 3 === 0 ? deadlineLine() || MOTIVATE[beat % MOTIVATE.length] : MOTIVATE[Math.floor(Math.random() * MOTIVATE.length)];
  caption(line);
}

// ---------- start ----------
fetch('/hq/data/tamil-deadlines.json').then(r => r.ok ? r.json() : []).then(d => { deadlines = Array.isArray(d.items) ? d.items : []; }).catch(() => {});
setTimeout(() => caption(isWorkTime() ? 'Vanakkam! That means welcome in Tamil. I\'m Tamil, the CEO, and the team is at work. Tap me if you want to talk.' : 'Vanakkam! That means welcome in Tamil. The floor is quiet tonight, but I\'m here. Tap me to talk.'), 3500);
setInterval(ambient, reduce ? 150000 : 95000);
if (!sessionStorage.getItem('tamil.arrived')) {
  sessionStorage.setItem('tamil.arrived', '1');
  fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'arrive', ref: document.referrer }) }).catch(() => {});
}

// Step aside while the office tour tells its story (its caption sits in the same place), and narrate it in Hemi's voice.
const tourCap = document.getElementById('cap');
let lastTour = '';
if (tourCap) new MutationObserver(() => {
  const on = tourCap.classList.contains('on');
  wrap.classList.toggle('away', on && !wrap.classList.contains('open'));
  $('mute').hidden = !on;
  const text = (tourCap.querySelector('p')?.textContent || '').trim();
  if (on && text && text !== lastTour) {
    lastTour = text;
    if (!tourCap.dataset.story && localStorage.getItem('tamil.voice') !== 'off' && CLIPS[text]) { voiceOn = true; $('mute').setAttribute('aria-pressed', 'false'); playClip(CLIPS[text]); }
  }
  if (!on) { lastTour = ''; }
}).observe(tourCap, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true, characterData: true });
$('mute').onclick = () => { const muting = voiceOn; setVoice(!muting); $('mute').setAttribute('aria-pressed', String(muting)); };

window.TamilHost = { open, close, ask, say: caption, setVoice, narrate, stop: stopClip, music, musicTime };
emit('idle');
