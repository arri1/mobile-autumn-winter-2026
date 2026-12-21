import { generateText, streamText, type LanguageModel } from 'ai';

import type { Message } from './conversation';

export async function answer(model: LanguageModel, messages: Message[],
  abortSignal: AbortSignal, show: (text: string) => void) {
  const options = {
    model, messages, abortSignal, maxOutputTokens: 192, maxRetries: 0,
    system: 'Answer briefly in the language of the user.',
  };
  let text = '';
  for await (const part of streamText(options).fullStream) {
    if (abortSignal.aborted) return;
    if (part.type === 'error') throw part.error;
    if (part.type === 'text-delta') {
      text += part.text;
      show(text);
    }
  }
  if (!text.trim() && !abortSignal.aborted) {
    const result = await generateText(options);
    if (!result.text.trim()) throw new Error('Модель вернула пустой ответ.');
    show(result.text);
  }
}
