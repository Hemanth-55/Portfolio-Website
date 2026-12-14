// Tamil's ear: one tap captures an utterance. The same moment feeds two things:
// 1. the browser's speech recogniser for the words, and
// 2. raw audio kept on the device for the voiceprint check.
// Listening stops on its own after a pause.

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canTranscribe = !!SR;

let stream = null;
let ctx = null;
let level = 0;
export const micLevel = () => level;

export async function openMic() {
  if (stream && stream.active) return;
  stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
  });
}

export function closeMic() {
  stream?.getTracks().forEach(t => t.stop());
  stream = null;
  ctx?.close().catch(() => {});
  ctx = null;
  level = 0;
}

async function toMono16k(chunks, rate) {
  const total = chunks.reduce((n, c) => n + c.length, 0);
  const pcm = new Float32Array(total);
  let off = 0;
  for (const c of chunks) { pcm.set(c, off); off += c.length; }
  if (rate === 16000 || !total) return pcm;
  const off16 = new OfflineAudioContext(1, Math.ceil(total * 16000 / rate), 16000);
  const buf = off16.createBuffer(1, total, rate);
  buf.copyToChannel(pcm, 0);
  const src = off16.createBufferSource();
  src.buffer = buf; src.connect(off16.destination); src.start();
  return (await off16.startRendering()).getChannelData(0);
}

/**
 * Listen for one utterance.
 * opts: { lang, onInterim(text), onSpeechStart(), maxSec, silenceSec, record:boolean, transcribe:boolean }
 * Resolves { text, pcm (16 kHz, speech part only), speechSec }.
 */
export function listen(opts = {}) {
  const { lang = 'en-IN', onInterim = () => {}, maxSec = 14, silenceSec = 1.1, waitSec = 7, transcribe = true } = opts;
  // Start the audio clock and the recogniser right away, inside the tap, so iPhone allows both.
  ctx = ctx && ctx.state !== 'closed' ? ctx : new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume?.().catch(() => {});
  let finalText = '', interimText = '', recDone = !transcribe || !SR, finished = false, recError = null;
  let rec = null;
  let maybeFinish = () => {};
  if (transcribe && SR) {
    rec = new SR();
    rec.lang = lang; rec.interimResults = true; rec.continuous = true; rec.maxAlternatives = 1;
    rec.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript; else interim += r[0].transcript;
      }
      interimText = interim;
      onInterim((finalText + ' ' + interim).trim());
    };
    rec.onerror = e => { recError = e.error || 'error'; recDone = true; maybeFinish(); };
    rec.onend = () => { recDone = true; maybeFinish(); };
    try { rec.start(); } catch { recDone = true; recError = 'start-failed'; }
  }
  let stopFn = () => {};
  const done = new Promise(async (resolve, reject) => {
    try { await openMic(); } catch (e) { try { rec?.abort(); } catch { /* ignore */ } return reject(new Error('Microphone permission is needed. Allow it in the browser and try again.')); }
    if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
    const rate = ctx.sampleRate;
    const source = ctx.createMediaStreamSource(stream);
    const proc = ctx.createScriptProcessor(4096, 1, 1);
    const sink = ctx.createGain(); sink.gain.value = 0;
    source.connect(proc); proc.connect(sink); sink.connect(ctx.destination);

    const frames = [];            // every frame, so speech edges aren't clipped
    const voiced = [];            // which frames held speech
    let noise = 0.004, started = false, lastVoice = 0, t0 = performance.now();

    proc.onaudioprocess = e => {
      const data = new Float32Array(e.inputBuffer.getChannelData(0));
      let sum = 0; for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
      const rms = Math.sqrt(sum / data.length);
      level = Math.min(1, rms * 12);
      const now = performance.now();
      const isVoice = rms > Math.max(0.01, noise * 3);
      if (!isVoice && !started) noise = noise * 0.9 + rms * 0.1;
      frames.push(data); voiced.push(isVoice);
      if (isVoice) { if (!started) { started = true; opts.onSpeechStart?.(); } lastVoice = now; }
      const elapsed = (now - t0) / 1000;
      if ((started && (now - lastVoice) / 1000 > silenceSec) || elapsed > maxSec || (!started && elapsed > waitSec)) stop();
    };

    let stopped = false;
    async function stop() {
      if (stopped) return; stopped = true;
      proc.onaudioprocess = null;
      try { source.disconnect(); proc.disconnect(); sink.disconnect(); } catch { /* already gone */ }
      level = 0;
      if (rec && !recDone) { try { rec.stop(); } catch { recDone = true; } setTimeout(() => { recDone = true; maybeFinish(); }, 1800); }
      maybeFinish();
    }
    stopFn = stop;

    maybeFinish = async function () {
      if (!stopped || !recDone || finished) return;
      finished = true;
      // Keep speech frames plus a little padding around them for the voiceprint.
      const keep = [];
      for (let i = 0; i < frames.length; i++) {
        if (voiced.slice(Math.max(0, i - 2), i + 3).some(Boolean)) keep.push(frames[i]);
      }
      const speechSec = voiced.filter(Boolean).length * 4096 / rate;
      const pcm = await toMono16k(keep, rate);
      resolve({ text: (finalText || interimText).trim(), pcm, speechSec, heard: started, recError });
    };
  });
  return { done, stop: () => stopFn() };
}
