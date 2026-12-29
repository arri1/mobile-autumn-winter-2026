import type { ChatModel } from './model';

const modelId = 'Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf';
const system = 'Answer concisely in the language of the last user message.';

export const modelAvailable = true;
let modelDownload: Promise<string> | undefined;
const progressListeners = new Set<(progress: number | null) => void>();
let progress = 0;

export async function prepareModel(onProgress: (progress: number | null) => void): Promise<ChatModel> {
  await import('./polyfills');
  let provider: typeof import('@react-native-ai/llama');
  try {
    provider = await import('@react-native-ai/llama');
  } catch {
    throw new Error('Открой приложение в мобильной сборке с llama.rn.');
  }
  const { generateText, streamText } = await import('ai');
  const { downloadModel, isModelDownloaded, llama } = provider;
  progressListeners.add(onProgress);
  try {
    if (!modelDownload) {
      progress = 0;
      modelDownload = isModelDownloaded(modelId).then((cached) =>
        downloadModel(modelId, cached ? undefined : (event) => {
          const next = Math.max(0, Math.min(100, Math.round(event.percentage)));
          if (!Number.isFinite(next) || next === progress) return;
          progress = next;
          for (const listener of progressListeners) listener(progress);
        }),
      ).catch((error: unknown) => {
        modelDownload = undefined;
        throw error;
      });
    }
    onProgress(progress);
    const path = await modelDownload;
    onProgress(null);
    const model = llama.languageModel(path);
    await model.prepare();

    return {
      async reply(messages, abortSignal, onText) {
        const options = { model, system, messages, abortSignal, maxOutputTokens: 256 };
        let text = '';
        for await (const part of streamText(options).fullStream) {
          if (part.type === 'error') throw part.error;
          if (part.type === 'text-delta') {
            text += part.text;
            onText(text);
          }
        }
        if (abortSignal.aborted || text.trim()) return;
        const fallback = await generateText(options);
        if (!fallback.text.trim()) throw new Error('Модель вернула пустой ответ. Попробуй переформулировать вопрос.');
        onText(fallback.text);
      },
      dispose: () => model.unload(),
    };
  } finally {
    progressListeners.delete(onProgress);
  }
}
