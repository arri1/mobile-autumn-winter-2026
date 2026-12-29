import { Wllama, LoggerWithoutDebug } from '@wllama/wllama/esm/index.js';

const url = 'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf';
export type Model = { engine: Wllama; unload: () => Promise<void> };

export async function prepare(signal: AbortSignal, status: (text: string) => void) {
  if (!window.isSecureContext || !navigator.storage?.getDirectory) {
    throw new Error('Откройте приложение через localhost или HTTPS в Chrome или Edge.');
  }
  const engine = new Wllama({
    'single-thread/wllama.wasm': new URL('/wllama.wasm', location.origin).href,
  }, { logger: LoggerWithoutDebug });
  try {
    status('Загрузка модели…');
    await engine.loadModelFromUrl(url, {
      signal, n_threads: 1, n_ctx: 2048, useCache: true,
      progressCallback: ({ loaded, total }) => {
        if (total > 0) status(loaded >= total ? 'Загрузка в память…' :
          'Скачивание · ' + Math.floor(100 * loaded / total) + '%');
      },
    });
    if (!signal.aborted) return { engine, unload: () => engine.exit() };
  } catch (error) {
    await engine.exit().catch(console.warn);
    throw error;
  }
  await engine.exit();
}

export async function reply(model: Model, messages: {role: 'user' | 'assistant'; content: string}[],
  abortSignal: AbortSignal, show: (text: string) => void) {
  const answer = await model.engine.createChatCompletion([
    { role: 'system', content: 'Answer briefly in the language of the question.' },
    ...messages,
  ], {
    abortSignal, nPredict: 192, sampling: { temp: 0.3 },
    onNewToken: (_, __, text) => {
      if (!abortSignal.aborted) show(text);
    },
  });
  if (abortSignal.aborted) return;
  if (!answer.trim()) throw new Error('Модель вернула пустой ответ. Уточните вопрос.');
  show(answer.trim());
}
