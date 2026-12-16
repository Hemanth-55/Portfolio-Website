// Tamil's voice: only Hemi's own recorded voice (Hemi, Dec 15: "Only my voice should be heard as Tamil's voice").
// A line that has a recording in /hq/voice/ plays it (a live answer that starts with a recorded line plays that
// opening). Anything else shows as text only. The device's built-in speech voices are never used.

let CLIPS = null;
const player = new Audio();
player.preload = 'auto';
let speaking = false;
export const isSpeaking = () => speaking;

async function clips() {
  if (CLIPS) return CLIPS;
  try { const r = await fetch('/hq/voice/clips.json'); CLIPS = r.ok ? await r.json() : {}; } catch { CLIPS = {}; }
  return CLIPS;
}
function clipFor(map, text) {
  if (map[text]) return map[text];
  let best = null;
  for (const k in map) if (k.length > 20 && text.startsWith(k) && (!best || k.length > best.length)) best = k;
  return best ? map[best] : null;
}

// Kept for the settings screen: there are no device voices to choose from any more.
export function loadVoices() { return clips().then(() => []); }
export const listVoices = () => [];
export function useVoice() { return ''; }

/** iOS only allows sound after a tap: call this inside the tap handler once. */
export function prime() {
  if (player.dataset.primed) return;
  player.dataset.primed = '1';
  player.muted = true; player.src = '/hq/voice/host-welcome.mp3';
  player.play().then(() => { player.pause(); player.muted = false; }).catch(() => { player.muted = false; delete player.dataset.primed; });
}

export function stop() { player.pause(); speaking = false; }

export async function say(text, { onStart, onEnd } = {}) {
  if (!text) return;
  const id = clipFor(await clips(), String(text).replace(/\s+/g, ' ').trim());
  if (!id) return; // no recording of this line: the text on screen is the answer
  return new Promise(resolve => {
    const done = () => { if (!speaking) return; speaking = false; player.onended = player.onerror = null; onEnd?.(); resolve(); };
    player.pause(); player.muted = false;
    player.onended = player.onerror = done;
    player.src = `/hq/voice/${id}.mp3`;
    speaking = true; onStart?.();
    player.play().catch(done);
  });
}
