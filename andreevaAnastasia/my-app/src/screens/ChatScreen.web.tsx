import ChatView from './ChatView';
import { filename, repository, type Prepare } from '../conversation';

const prepare: Prepare = async (setStatus, signal) => {
  const { Wllama } = await import('@wllama/wllama/esm/index.js');
  const model = new Wllama({ 'single-thread/wllama.wasm': '/wllama.wasm' }, {
    suppressNativeLog: true, allowOffline: true,
  });
  const config = { n_threads: 1, n_ctx: 2048 };
  try {
    // A local GGUF is optional. Otherwise Wllama manages the browser cache.
    const url = '/models/' + filename;
    const local = await fetch(url, { method: 'HEAD', signal });
    if (local.ok && Number(local.headers.get('content-length')) === 491400032) {
      setStatus('Загрузка в память…');
      const response = await fetch(url, { signal });
      if (!response.ok) throw new Error('Не удалось прочитать локальный файл модели.');
      await model.loadModel([await response.blob()], config);
    } else {
      setStatus('Проверяем кэш браузера…');
      await model.loadModelFromUrl(`https://huggingface.co/${repository}/resolve/main/${filename}`, {
        ...config, signal,
        progressCallback: ({ loaded, total }) => {
          if (!total) return setStatus('Скачивание…');
          setStatus(loaded < total ? `Скачивание ${Math.floor(100 * loaded / total)}%` : 'Загрузка в память…');
        },
      });
    }
  } catch (error) {
    await model.exit().catch(() => {});
    throw error;
  }

  return {
    unload: () => model.exit(),
    async reply(messages, abortSignal, show) {
      const result = await model.createChatCompletion([
        { role: 'system', content: 'Answer briefly in the language of the user.' },
        ...messages,
      ], {
        nPredict: 192, sampling: { temp: 0.2 }, abortSignal,
        onNewToken: (_, __, text) => show(text),
      });
      if (abortSignal.aborted) return;
      if (!result.trim()) throw new Error('Модель вернула пустой ответ.');
      show(result.trim());
    },
  };
};

export default function ChatScreen() {
  return <ChatView prepare={prepare} title="Qwen 0.5B · В браузере" />;
}
