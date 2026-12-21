import { generateText, streamText, type LanguageModel } from 'ai';

export type Message = { role: 'user' | 'assistant'; content: string; failed?: boolean };

export async function answer(model: LanguageModel, history: Message[],
  abortSignal: AbortSignal, show: (text: string) => void) {
  // Keep recent complete turns within the small model's context.
  const messages = history.slice(-1);
  let length = messages[0].content.length;
  for (let i = history.length - 2; i > 0; i -= 2) {
    const reply = history[i];
    const question = history[i - 1];
    if (reply.failed) continue;
    length += question.content.length + reply.content.length;
    if (length > 1400) break;
    messages.unshift(question, reply);
  }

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
