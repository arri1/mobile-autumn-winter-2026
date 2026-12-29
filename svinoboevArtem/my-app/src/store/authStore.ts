import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { persist, type PersistStorage } from 'zustand/middleware';
import * as api from '../api';
import type { User } from '../api';
import { useChatStore } from './chatStore';
import { usePostsStore } from './postsStore';

type AuthState = {
  user: User | null;
  token: string | null;
  hasHydrated: boolean; // true, когда стор прочитался из памяти телефона
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

type Saved = Pick<AuthState, 'user' | 'token'>;

const TOKEN_KEY = 'auth.token'; // SecureStore разрешает в ключах только буквы, цифры и . _ -

// Токен это по сути пароль, поэтому он лежит в защищённом хранилище телефона (Keychain на iOS,
// Keystore на Android). Остальное остаётся в AsyncStorage.
const authStorage: PersistStorage<Saved> = {
  getItem: async (name) => {
    const json = await AsyncStorage.getItem(name);
    // Keychain переживает удаление приложения. Записи нет, значит установили заново: старый токен не беру.
    if (!json) return null;
    const saved = JSON.parse(json);
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    // раньше токен лежал прямо в AsyncStorage, такой вход тоже принимаю
    return { ...saved, state: { ...saved.state, token: token ?? saved.state.token ?? null } };
  },
  setItem: async (name, { state: { token, ...rest }, version }) => {
    try {
      if (token) await SecureStore.setItemAsync(TOKEN_KEY, token);
      else await SecureStore.deleteItemAsync(TOKEN_KEY);
      await AsyncStorage.setItem(name, JSON.stringify({ state: rest, version }));
    } catch (e) {
      // вход сработает, просто после перезапуска придётся войти ещё раз
      console.warn('Не удалось сохранить вход', e);
    }
  },
  removeItem: async (name) => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await AsyncStorage.removeItem(name);
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      hasHydrated: false,

      // ошибки тут не ловлю, их показывает экран входа
      login: async (email, password) => {
        const { user, token } = await api.login(email, password);
        set({ user, token });
      },

      register: async (email, password) => {
        const { user, token } = await api.register(email, password);
        set({ user, token });
      },

      logout: () => {
        set({ user: null, token: null });
        // следующий, кто войдёт с этого телефона, не должен видеть мои посты и переписку
        usePostsStore.getState().clear();
        useChatStore.getState().clear();
      },
    }),
    {
      name: 'auth',
      storage: authStorage,
      partialize: (s) => ({ user: s.user, token: s.token }),
      // Вызывается и после ошибки чтения, поэтому заставка не зависнет. А ещё setState сразу
      // сохраняет стор, и токен из старого AsyncStorage переезжает в SecureStore.
      onRehydrateStorage: () => () => {
        useAuthStore.setState({ hasHydrated: true });
      },
    },
  ),
);

// api.ts не импортирует стор (получился бы круг), поэтому токен ему отдаю сам
useAuthStore.subscribe((s) => api.setToken(s.token));
