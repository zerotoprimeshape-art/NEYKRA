import { env, pipeline } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';

env.allowLocalModels = false;
if (env.backends.onnx.wasm) env.backends.onnx.wasm.numThreads = 1;

const FREQUENCE = 16000, ETAPE = 20 * FREQUENCE, MARGE = 3 * FREQUENCE;

async function analyserParPortions(transcrire, audio, progres) {
  const chunks = [];
  for (let debut = 0; debut < audio.length; debut += ETAPE) {
    const fin = Math.min(debut + ETAPE, audio.length);
    const origine = Math.max(0, debut - MARGE);
    const portion = audio.subarray(origine, Math.min(fin + MARGE, audio.length));
    const r = await transcrire(portion, {
      task: 'transcribe', language: 'french', return_timestamps: 'word',
      no_repeat_ngram_size: 5, max_new_tokens: 200
    });
    for (const mot of r.chunks || []) {
      const [a, b] = mot.timestamp || [];
      if (!Number.isFinite(a)) continue;
      const t0 = a + origine / FREQUENCE;
      const t1 = Number.isFinite(b) ? Math.min(b + origine / FREQUENCE, audio.length / FREQUENCE) : null;
      const milieu = t1 === null ? t0 : (t0 + t1) / 2;
      if (milieu >= debut / FREQUENCE && milieu < fin / FREQUENCE) {
        chunks.push({text:mot.text, timestamp:[t0,t1]});
      }
    }
    progres(Math.round(fin * 100 / audio.length));
  }
  return { chunks };
}

self.onmessage = async function (event) {
  try {
    const transcrire = await pipeline('automatic-speech-recognition', 'Xenova/whisper-small', {
      device: 'wasm', dtype: 'q8', revision: '2d67713f236afa48a18992566e7647f6ca848e13'
    });
    self.postMessage({ type: 'analyse', pourcentage: 0 });
    const resultat = await analyserParPortions(transcrire, event.data, pourcentage => {
      self.postMessage({ type: 'analyse', pourcentage });
    });
    self.postMessage({ type: 'resultat', resultat });
  } catch (e) {
    self.postMessage({ type: 'erreur' });
  }
};
