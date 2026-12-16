// Tamil's voice: only Hemi's own recorded voice (Hemi, Dec 16: "Only my voice should be heard as Tamil's voice").
// Lines recorded in his voice live in /hq/voice/ (text -> clip in /hq/voice/clips.json). A line with no recording
// is shown as text and not spoken: there is no device or robot voice anywhere any more.

let CLIPS = {};
const ready = fetch('/hq/voice/clips.json').then(r => r.ok ? r.json() : {}).then(m => { CLIPS = m || {}; }).catch(() => {});
const player = new Audio(); player.preload = 'auto';
let speaking = false, finish = null;
const HEMI = { name: "Hemi's voice", lang: 'en' };
export const isSpeaking = () => speaking;

export function loadVoices() { return ready.then(() => [HEMI]); }
export const listVoices = () => [HEMI];
export function useVoice() { return HEMI.name; }

/** iOS only plays audio after a tap: call this inside the tap handler once. */
export function prime() {
  if (player.dataset.ok) return;
  player.muted = true; player.src = '/hq/voice/host-welcome.mp3';
  player.play().then(() => { player.pause(); player.muted = false; player.dataset.ok = '1'; }).catch(() => { player.muted = false; });
}

export function stop() { player.pause(); speaking = false; if (finish) { const f = finish; finish = null; f(); } }

export function say(text, { onStart, onEnd } = {}) {
  return ready.then(() => new Promise(resolve => {
    stop();
    const id = text && CLIPS[String(text).trim()];
    if (!id) { onEnd?.(); resolve(); return; } // no recording in Hemi's voice: text only
    const end = () => { if (finish !== end) return; finish = null; speaking = false; player.onended = player.onerror = null; onEnd?.(); resolve(); };
    finish = end; speaking = true; onStart?.();
    player.muted = false; player.onended = end; player.onerror = end;
    player.src = `/hq/voice/${id}.mp3`;
    player.play().catch(end);
  }));
}
