import { downloadModel, getModelPath, isModelDownloaded, llama } from '@react-native-ai/llama';

const id = 'Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf';
export type Model = ReturnType<typeof llama.languageModel>;

// A remount must not start another download into the same temporary file.
let download: Promise<string> | undefined;
const listeners = new Set<(status: string) => void>();

async function fetchModel(status: (text: string) => void) {
  status('Скачивание · 0%');
  listeners.add(status);
  try {
    download ??= downloadModel(id, ({ percentage }) => {
      if (Number.isFinite(percentage) && percentage >= 0 && percentage < 100) {
        listeners.forEach(report => report('Скачивание · ' + Math.round(percentage) + '%'));
      }
    }).finally(() => { download = undefined; });
    return await download;
  } finally {
    listeners.delete(status);
  }
}

export async function prepare(signal: AbortSignal, status: (text: string) => void) {
  const cached = await isModelDownloaded(id);
  if (signal.aborted) return;
  const path = cached ? getModelPath(id) : await fetchModel(status);
  if (signal.aborted) return;
  status('Загрузка в память…');
  const model = llama.languageModel(path);
  try {
    await model.prepare();
    if (!signal.aborted) return model;
  } catch (error) {
    await model.unload();
    throw error;
  }
  await model.unload();
}
export { reply } from './reply';
