import { env, pipeline } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';

// Un seul thread WASM permet aussi l'exécution sans isolation interorigines.
env.allowLocalModels = false;
if (env.backends.onnx.wasm) env.backends.onnx.wasm.numThreads = 1;

self.onmessage = async function (event) {
  try {
    const transcrire = await pipeline('automatic-speech-recognition', 'Xenova/whisper-small', {
      device: 'wasm',
      dtype: 'q8',
      revision: '2d67713f236afa48a18992566e7647f6ca848e13'
    });
    self.postMessage({ type: 'analyse' });
    const resultat = await transcrire(event.data, {
      task: 'transcribe', language: 'french', chunk_length_s: 25, stride_length_s: 4, return_timestamps: 'word', no_repeat_ngram_size: 5, max_new_tokens: 200
    });
    self.postMessage({ type: 'resultat', resultat });
  } catch (e) {
    self.postMessage({ type: 'erreur' });
  }
};
