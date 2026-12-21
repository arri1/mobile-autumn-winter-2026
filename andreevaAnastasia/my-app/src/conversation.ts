export type Message = { role: 'user' | 'assistant'; content: string; failed?: boolean };

export type Engine = {
  reply: (messages: Message[], signal: AbortSignal, show: (text: string) => void) => Promise<void>;
  unload: () => Promise<void>;
};

export type Prepare = (status: (text: string) => void, signal: AbortSignal) => Promise<Engine>;

export const filename = 'qwen2.5-0.5b-instruct-q4_k_m.gguf';
export const repository = 'Qwen/Qwen2.5-0.5B-Instruct-GGUF';

export function recentMessages(history: Message[]) {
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
  return messages;
}
