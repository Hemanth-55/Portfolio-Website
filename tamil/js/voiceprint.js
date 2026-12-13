// Main-thread client for the voiceprint worker.
let worker = null;
let next = 0;
const pending = new Map();
let onProgress = () => {};
let state = 'idle'; // idle | loading | ready | failed

function ensure() {
  if (worker) return worker;
  worker = new Worker(new URL('./voiceprint-worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => {
    if (data.type === 'progress') return onProgress(data);
    const p = pending.get(data.id);
    if (!p) return;
    pending.delete(data.id);
    data.type === 'error' ? p.reject(new Error(data.message)) : p.resolve(data);
  };
  worker.onerror = e => { state = 'failed'; for (const p of pending.values()) p.reject(new Error(e.message || 'Voice engine crashed')); pending.clear(); worker = null; };
  return worker;
}

function call(msg, transfer) {
  const id = ++next;
  return new Promise((resolve, reject) => { pending.set(id, { resolve, reject }); ensure().postMessage({ ...msg, id }, transfer || []); });
}

export const voiceState = () => state;
export function onLoadProgress(fn) { onProgress = fn; }

export async function warmUp() {
  if (state === 'ready') return;
  state = 'loading';
  try { await call({ type: 'load' }); state = 'ready'; }
  catch (e) { state = 'failed'; throw e; }
}

/** 16 kHz mono Float32Array in, 512-number speaker embedding out. */
export async function embed(pcm16k) {
  const copy = new Float32Array(pcm16k);
  const { embedding } = await call({ type: 'embed', pcm: copy }, [copy.buffer]);
  state = 'ready';
  return embedding;
}

/** On-device speech-to-text, used when device dictation isn't available or privacy mode is on. */
export async function transcribe(pcm16k) {
  const copy = new Float32Array(pcm16k);
  const { text } = await call({ type: 'transcribe', pcm: copy }, [copy.buffer]);
  return text.replace(/^\[.*?\]$/, '').trim(); // drop "[BLANK_AUDIO]" style markers
}
export const warmUpTranscriber = () => call({ type: 'load-asr' });
