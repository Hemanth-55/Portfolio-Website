// Runs the speaker-verification model off the main thread.
// WavLM-Base-Plus fine-tuned for speaker verification (Microsoft), ONNX q8 build by Xenova (~100 MB, downloaded once, then cached).
// Audio arrives as 16 kHz mono Float32 PCM and never leaves the device; only the model files are downloaded.
import { AutoProcessor, WavLMForXVector, pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';

const MODEL = 'Xenova/wavlm-base-plus-sv';
env.allowLocalModels = false;
let ready = null;
let asr = null; // on-device speech-to-text (Whisper base.en), loaded only when needed
const ASR_MODEL = 'Xenova/whisper-base.en';

function load() {
  if (!ready) {
    ready = (async () => {
      const progress = p => { if (p.status === 'progress' && p.total) self.postMessage({ type: 'progress', loaded: p.loaded, total: p.total, file: p.file }); };
      const processor = await AutoProcessor.from_pretrained(MODEL, { progress_callback: progress });
      const model = await WavLMForXVector.from_pretrained(MODEL, { dtype: 'q8', device: 'wasm', progress_callback: progress });
      return { processor, model };
    })();
    ready.catch(() => { ready = null; });
  }
  return ready;
}

function loadAsr() {
  if (!asr) {
    const progress = p => { if (p.status === 'progress' && p.total) self.postMessage({ type: 'progress', loaded: p.loaded, total: p.total, file: p.file, asr: true }); };
    asr = pipeline('automatic-speech-recognition', ASR_MODEL, { dtype: 'q8', device: 'wasm', progress_callback: progress });
    asr.catch(() => { asr = null; });
  }
  return asr;
}

self.onmessage = async ({ data }) => {
  const { id, type } = data;
  try {
    if (type === 'load') {
      await load();
      self.postMessage({ id, type: 'ready' });
    } else if (type === 'embed') {
      const { processor, model } = await load();
      const inputs = await processor(data.pcm);
      const { embeddings } = await model(inputs);
      self.postMessage({ id, type: 'embedding', embedding: Array.from(embeddings.data) });
    } else if (type === 'transcribe') {
      const run = await loadAsr();
      const out = await run(data.pcm, { language: undefined, chunk_length_s: 30 });
      self.postMessage({ id, type: 'text', text: String(out.text || '').trim() });
    } else if (type === 'load-asr') {
      await loadAsr();
      self.postMessage({ id, type: 'ready' });
    }
  } catch (err) {
    self.postMessage({ id, type: 'error', message: String(err?.message || err) });
  }
};
