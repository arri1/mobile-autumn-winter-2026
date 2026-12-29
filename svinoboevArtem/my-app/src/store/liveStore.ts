import { create } from 'zustand';
import {
  buildHistory,
  downloadModelFile,
  hasModelFile,
  prepareModel,
  removeModelFile,
  streamAnswer,
} from '../llm';
import { useChatStore, type AnswerEnd } from './chatStore';

export type ModelState =
  | { kind: 'checking' }
  | { kind: 'downloading'; percent: number }
  | { kind: 'loading' }
  | { kind: 'ready' }
  | { kind: 'error'; message: string; downloaded: boolean };

type LiveState = {
  model: ModelState;
  busy: boolean; // модель отвечает
  text: string; // ответ, который печатается сейчас
  loadModel: () => Promise<void>;
  downloadAgain: () => Promise<void>;
  ask: (question: string) => void;
  retry: () => void;
  stop: () => void;
};

let loadingNow = false; // два prepare() одновременно роняют llama
let controller: AbortController | null = null;

// Что происходит с моделью прямо сейчас. На диск не пишется.
// Живёт вне экрана, поэтому ответ не прерывается, если уйти на другую вкладку.
export const useLiveStore = create<LiveState>()((set, get) => {
  async function answer() {
    controller = new AbortController();
    const { signal } = controller;
    const question = useChatStore.getState().messages.at(-1);
    let text = '';
    let end: AnswerEnd = 'done';
    let error: string | undefined;

    set({ busy: true, text: '' });
    // токены идут чаще, чем успевает глаз, поэтому экран обновляю 10 раз в секунду
    const timer = setInterval(() => set({ text }), 100);

    try {
      const history = buildHistory(useChatStore.getState().messages);
      end = await streamAnswer(history, signal, (t) => {
        text = t;
      });
    } catch (e) {
      if (signal.aborted) end = 'stopped';
      else error = e instanceof Error ? e.message : 'Что-то пошло не так';
    } finally {
      clearInterval(timer);
      controller = null;
    }

    // если историю стёрли, пока модель отвечала, дописывать уже некуда
    const { messages, add } = useChatStore.getState();
    if (question && messages.includes(question)) {
      add({ id: `a${Date.now()}`, role: 'assistant', text: text.trim(), end, error });
    }
    set({ busy: false, text: '' });
  }

  return {
    model: { kind: 'checking' },
    busy: false,
    text: '',

    // Первый раз модель скачивается, потом берётся с диска.
    loadModel: async () => {
      if (loadingNow || get().model.kind === 'ready') return;
      loadingNow = true;
      let downloaded = false;
      try {
        downloaded = await hasModelFile();
        if (!downloaded) {
          set({ model: { kind: 'downloading', percent: 0 } });
          await downloadModelFile((percent) => set({ model: { kind: 'downloading', percent } }));
          downloaded = true;
        }
        set({ model: { kind: 'loading' } });
        await prepareModel();
        set({ model: { kind: 'ready' } });
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Причина неизвестна';
        set({ model: { kind: 'error', message, downloaded } });
      } finally {
        loadingNow = false;
      }
    },

    // Скачанный файл мог испортиться на диске, тогда простое «Повторить» не поможет никогда.
    downloadAgain: async () => {
      await removeModelFile().catch(() => {});
      await get().loadModel();
    },

    ask: (question) => {
      const text = question.trim();
      if (!text || get().busy || get().model.kind !== 'ready') return;
      useChatStore.getState().add({ id: `q${Date.now()}`, role: 'user', text });
      answer();
    },

    // Прошлый неудачный ответ убирается, вопрос остаётся тем же.
    retry: () => {
      if (get().busy || get().model.kind !== 'ready') return;
      const { messages, remove } = useChatStore.getState();
      const last = messages.at(-1);
      if (!last) return;
      if (last.role === 'assistant') remove(last.id);
      answer();
    },

    stop: () => controller?.abort(),
  };
});

// Вышли из аккаунта, история стёрлась: модели больше не для кого писать.
useChatStore.subscribe((s) => {
  if (s.messages.length === 0) controller?.abort();
});
