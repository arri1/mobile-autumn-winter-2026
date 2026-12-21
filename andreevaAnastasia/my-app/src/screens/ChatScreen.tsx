import ChatView from './ChatView';
import { filename, repository, type Prepare } from '../conversation';
import { answer } from '../chat';

const prepare: Prepare = async (setStatus, signal) => {
  const modelId = `${repository}/${filename}`;
  const { llama, isModelDownloaded, downloadModel } = await import('@react-native-ai/llama');
  const cached = await isModelDownloaded(modelId);
  signal.throwIfAborted();
  if (!cached) setStatus('Скачивание 0%');
  const path = await downloadModel(modelId, ({ percentage }) => {
    if (!signal.aborted && !cached) setStatus(Number.isFinite(percentage) && percentage >= 0
      ? `Скачивание ${percentage}%` : 'Скачивание…');
  });
  signal.throwIfAborted();
  setStatus('Загрузка в память…');
  const local = llama.languageModel(path);
  await local.prepare();
  return {
    reply: (messages, abort, show) => answer(local, messages, abort, show),
    unload: () => local.unload(),
  };
};

export default function ChatScreen() {
  return <ChatView prepare={prepare} title="On-device · Llama (Qwen 0.5B)" />;
}
