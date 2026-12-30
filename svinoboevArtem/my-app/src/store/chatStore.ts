import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

// Чем закончился ответ: сам, кнопкой «Стоп» или упёрся в предел длины.
export type AnswerEnd = 'done' | 'stopped' | 'limit';

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  end?: AnswerEnd;
  error?: string;
};

const KEEP = 200; // старее этого историю не храню

type ChatState = {
  messages: Message[];
  add: (message: Message) => void;
  remove: (id: string) => void;
  clear: () => void;
};

// История чата лежит на диске. Пока ответ печатается, он живёт в liveStore, сюда попадает только готовый.
export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      messages: [],
      add: (message) => set((s) => ({ messages: [...s.messages, message].slice(-KEEP) })),
      remove: (id) => set((s) => ({ messages: s.messages.filter((m) => m.id !== id) })),
      clear: () => set({ messages: [] }),
    }),
    { name: 'chat', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
