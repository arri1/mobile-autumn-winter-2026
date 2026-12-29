export type ChatMessage = { role: 'user' | 'assistant'; content: string };

export type ChatModel = {
  reply: (messages: ChatMessage[], signal: AbortSignal, onText: (text: string) => void) => Promise<void>;
  dispose: () => Promise<void>;
};

export const modelAvailable = false;

export async function prepareModel(
  _onProgress: (progress: number | null) => void,
): Promise<ChatModel> {
  throw new Error('Для запуска Qwen нужна мобильная сборка с llama.rn.');
}
