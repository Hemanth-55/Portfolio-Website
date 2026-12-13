// Tamil's voice: the device's own speech voices. Free, offline once installed, nothing sent anywhere.
// On iPhone/Mac the best ones are the "Premium" or "Enhanced" voices (Settings > Accessibility > Spoken Content > Voices).

const synth = window.speechSynthesis;
let voices = [];
let chosen = null;
let speaking = false;
export const isSpeaking = () => speaking || synth?.speaking;

function rank(v) {
  let s = 0;
  if (!/^en/i.test(v.lang)) return -99;
  if (/premium/i.test(v.name)) s += 6;
  if (/enhanced|neural|natural/i.test(v.name)) s += 4;
  if (/en[-_]GB/i.test(v.lang)) s += 2; // a British voice feels most like Jarvis
  if (/daniel|arthur|oliver|jamie|evan|aaron|nathan|tom|alex|google uk english male/i.test(v.name)) s += 2;
  if (/novelty|bells|boing|bubbles|cellos|whisper|zarvox|organ|trinoids|wobble|bad news|good news|jester|superstar|albert|fred|junior|ralph|kathy|grandma|grandpa|eddy|flo|reed \(|rocko|sandy|shelley/i.test(v.name)) s -= 20;
  if (v.localService) s += 1;
  return s;
}

export function loadVoices() {
  return new Promise(resolve => {
    const pick = () => {
      voices = (synth?.getVoices() || []).filter(v => /^en/i.test(v.lang)).sort((a, b) => rank(b) - rank(a));
      resolve(voices);
    };
    pick();
    if (!voices.length && synth) { synth.onvoiceschanged = pick; setTimeout(pick, 1200); }
  });
}

export const listVoices = () => voices;

export function useVoice(name) {
  chosen = voices.find(v => v.name === name) || voices[0] || null;
  return chosen?.name || '';
}

/** iOS only allows speech after a tap: call this inside the tap handler once. */
export function prime() {
  if (!synth) return;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0; synth.speak(u);
}

export function stop() { synth?.cancel(); speaking = false; }

export function say(text, { onStart, onEnd } = {}) {
  return new Promise(resolve => {
    if (!synth || !text) { resolve(); return; }
    synth.cancel();
    // Speak sentence by sentence: Safari cuts very long utterances short.
    const parts = text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*\s*/g) || [text];
    speaking = true; onStart?.();
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p.trim());
      if (chosen) { u.voice = chosen; u.lang = chosen.lang; } else u.lang = 'en-GB';
      u.rate = 1.0; u.pitch = 0.95;
      if (i === parts.length - 1) u.onend = u.onerror = () => { speaking = false; onEnd?.(); resolve(); };
      synth.speak(u);
    });
  });
}
