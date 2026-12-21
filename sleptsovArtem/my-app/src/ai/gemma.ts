import { llama } from '@react-native-ai/llama';
import * as FS from 'expo-file-system/legacy';
import { generateText, streamText } from 'ai';

const filename = 'gemma-3-270m-it-Q4_K_M.gguf';
const expectedSize = 253115424;
const url = 'https://huggingface.co/unsloth/gemma-3-270m-it-GGUF/resolve/main/' + filename;

// Use the native Expo filesystem to avoid incompatible blob-util bridge versions.
async function modelPath(report: (status: string) => void) {
  if (!FS.documentDirectory) throw new Error('Хранилище недоступно');
  const file = FS.documentDirectory + filename;
  const cached = await FS.getInfoAsync(file);
  if (!cached.exists || cached.size !== expectedSize) {
    const temp = file + '.download';
    report('Скачивание · 0%');
    try {
      const transfer = FS.createDownloadResumable(url, temp, {}, progress => {
        const percent = Math.floor(progress.totalBytesWritten * 100 / expectedSize);
        report('Скачивание · ' + Math.min(percent, 100) + '%');
      });
      const result = await transfer.downloadAsync();
      if (result?.status !== 200) throw new Error('Ошибка скачивания HTTP ' + result?.status);
      const downloaded = await FS.getInfoAsync(temp);
      if (!downloaded.exists || downloaded.size !== expectedSize) {
        throw new Error('Файл модели скачан не полностью. Повторите загрузку.');
      }
      if (cached.exists) await FS.deleteAsync(file);
      await FS.moveAsync({ from: temp, to: file });
    } finally {
      await FS.deleteAsync(temp, { idempotent: true });
    }
  }
  return file.replace('file://', '');
}
export type Message = { role: 'user' | 'assistant'; content: string; error?: boolean; interrupted?: boolean };

async function load(report: (status: string) => void) {
  const path = await modelPath(report);
  report('Загрузка в память…');
  const model = llama(path, { contextParams: { n_ctx: 2048, n_gpu_layers: 0 } });
  await model.prepare();
  return model;
}

// Share weights across sessions. Each request supplies its own conversation.
let loading: ReturnType<typeof load> | undefined;
export function prepare(report: (status: string) => void) {
  return loading ??= load(report).catch(error => {
    loading = undefined;
    throw error;
  });
}

function conversation(history: Message[]) {
  const question = history[history.length - 1].content;
  const instruction = 'Ответь на языке вопроса. Сразу дай суть, затем поясни её или приведи пример. Обычно достаточно 2–4 предложений. Учитывай просьбы о формате и длине. Заверши мысль.';
  const messages: Message[] = [{ role: 'user', content: instruction + '\n\n' + question }];
  let remaining = 1400 - question.length;

  // Keep complete turns only. Never feed an interrupted answer back as an example.
  for (let i = history.length - 2; i > 0 && messages.length < 7; i--) {
    const reply = history[i];
    const request = history[i - 1];
    if (reply.role !== 'assistant' || request.role !== 'user' || reply.error || reply.interrupted) continue;
    remaining -= request.content.length + reply.content.length;
    if (remaining < 0) break;
    messages.unshift({ role: 'user', content: request.content }, { role: 'assistant', content: reply.content });
    i--;
  }
  return messages;
}

function finish(text: string, reason: string) {
  const value = text.trim();
  if (reason !== 'length' || value.includes('```')) return value;
  // Only discard an incomplete tail if at least one full sentence remains.
  const complete = value.match(/^[\s\S]*[.!?…][»”"')]*(?=\s|$)/u)?.[0];
  return complete || value;
}

export async function answer(history: Message[], abortSignal: AbortSignal, show: (text: string) => void) {
  const model = await loading;
  if (!model) throw new Error('Модель ещё не готова');
  const options = {
    model, messages: conversation(history), abortSignal,
    maxOutputTokens: 384, temperature: 0.45, maxRetries: 0,
  };
  let text = '';
  let reason = '';
  for await (const part of streamText(options).fullStream) {
    if (abortSignal.aborted) return;
    if (part.type === 'error') throw part.error;
    if (part.type === 'finish') reason = part.finishReason;
    if (part.type === 'text-delta') show(text += part.text);
  }
  if (abortSignal.aborted) return;
  if (!text.trim()) {
    const result = await generateText(options);
    if (!result.text.trim()) throw new Error('Пустой ответ. Попробуйте переформулировать вопрос.');
    text = result.text;
    reason = result.finishReason;
  }
  if (!abortSignal.aborted) show(finish(text, reason));
}
