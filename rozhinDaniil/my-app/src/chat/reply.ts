import { generateText, streamText, type LanguageModel, type ModelMessage } from 'ai';

export async function reply(model: LanguageModel, messages: ModelMessage[],
  abortSignal: AbortSignal, show: (text: string) => void) {
  const options = {
    model, messages, abortSignal, maxOutputTokens: 256, maxRetries: 0,
    system: 'Answer briefly in the language of the question.',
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
    if (!result.text.trim()) throw new Error('Модель вернула пустой ответ. Уточните вопрос.');
    if (!abortSignal.aborted) show(result.text.trim());
  }
}
