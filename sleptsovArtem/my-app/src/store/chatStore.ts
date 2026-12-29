import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Message } from '../ai/gemma';

interface Chat {
  history: Message[];
  save(history: Message[]): Promise<void>;
}

export function createChatStore(name: string) {
  return create<Chat>()(persist(set => ({
    history: [],
    save: async history => { await set({ history }); },
  }), {
    name,
    skipHydration: true,
    storage: createJSONStorage(() => ({
      async getItem(key) {
        const raw = await AsyncStorage.getItem(key);
        // Пара 6 сохраняла массив сообщений без оболочки Zustand.
        if (raw?.trimStart().startsWith('[')) {
          return JSON.stringify({ state: { history: JSON.parse(raw) }, version: 0 });
        }
        return raw;
      },
      setItem: (key, value) => AsyncStorage.setItem(key, value),
      removeItem: key => AsyncStorage.removeItem(key),
    })),
  }));
}
