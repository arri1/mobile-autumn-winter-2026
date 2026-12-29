import { downloadModel, isModelDownloaded, llama, removeModel } from '@react-native-ai/llama';
import { generateText, streamText, type LanguageModel, type ModelMessage } from 'ai';
import type { AnswerEnd, Message } from './store/chatStore';

// Всё, что связано с моделью: скачать, загрузить в память, спросить.
// Импортировать только из нативной сборки, в Expo Go модуля llama нет.
const MODEL_ID = 'Qwen/Qwen2.5-0.5B-Instruct-GGUF/qwen2.5-0.5b-instruct-q4_k_m.gguf';
const SYSTEM_PROMPT = 'Ты помощник, который работает прямо на телефоне. Отвечай коротко.';

// В память модели входит 2048 токенов на всё: 512 оставляю ответу, остальное вопросу и истории.
// По-русски токен бывает короче двух букв, поэтому историю меряю с запасом.
const ANSWER_TOKENS = 512;
const HISTORY_CHARS = 2400;

let model: LanguageModel | null = null;

export const hasModelFile = () => isModelDownloaded(MODEL_ID);
export const removeModelFile = () => removeModel(MODEL_ID);

export async function downloadModelFile(onPercent: (percent: number) => void) {
  await downloadModel(MODEL_ID, (p) => {
    if (Number.isFinite(p.percentage)) onPercent(Math.round(p.percentage));
  });
}

export async function prepareModel() {
  const path = await downloadModel(MODEL_ID); // файл уже скачан, отсюда нужен только путь
  const next = llama.languageModel(path);
  await next.prepare();
  model = next;
}

// Хвост разговора, который помещается в модель. Беру целые пары «вопрос и ответ» от новых к старым,
// неудачные пропускаю: текст ошибки модели ни к чему.
export function buildHistory(messages: Message[]): ModelMessage[] {
  const question = messages[messages.length - 1];
  const history: ModelMessage[] = [{ role: 'user', content: question.text }];
  let size = question.text.length;

  for (let i = messages.length - 2; i > 0; i--) {
    const answer = messages[i];
    const asked = messages[i - 1];
    if (answer.role !== 'assistant' || asked.role !== 'user') continue;
    if (answer.error || !answer.text) continue;

    size += asked.text.length + answer.text.length;
    if (size > HISTORY_CHARS) break;
    history.unshift({ role: 'user', content: asked.text }, { role: 'assistant', content: answer.text });
  }
  return history;
}

// Qwen любит разметку, а экран показывает простой текст: убираю жирный шрифт и решётки заголовков.
function plain(text: string) {
  return text.replace(/\*\*|^#+ /gm, '');
}

// Отвечает по кусочкам: onText каждый раз получает весь текст, который уже готов.
export async function streamAnswer(
  messages: ModelMessage[],
  signal: AbortSignal,
  onText: (text: string) => void,
): Promise<AnswerEnd> {
  if (!model) throw new Error('Модель ещё не загружена');
  const request = {
    model,
    system: SYSTEM_PROMPT,
    messages,
    abortSignal: signal,
    maxOutputTokens: ANSWER_TOKENS,
    maxRetries: 0,
  };

  let answer = '';
  let end: AnswerEnd = 'done';
  // ошибки ловлю в цикле ниже, без onError SDK ещё и печатает их в консоль
  const result = streamText({ ...request, onError: () => {} });

  for await (const part of result.fullStream) {
    if (part.type === 'text-delta') {
      answer += part.text;
      onText(plain(answer));
    } else if (part.type === 'finish') {
      if (part.finishReason === 'length') end = 'limit';
    } else if (part.type === 'error') {
      throw part.error instanceof Error ? part.error : new Error(String(part.error));
    }
  }
  if (signal.aborted) return 'stopped';

  // иногда стрим приходит пустой, тогда пробую обычный generateText
  if (!answer.trim()) {
    const { text } = await generateText(request);
    if (!text.trim()) throw new Error('Модель промолчала, спроси по-другому.');
    onText(plain(text));
  }
  return end;
}
