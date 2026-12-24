import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import * as api from '../api';
import type { User } from '../api';
import { usePostsStore } from './postsStore';

type AuthState = {
  user: User | null;
  token: string | null;
  hasHydrated: boolean; // true, когда стор прочитался из памяти телефона
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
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
        usePostsStore.setState({ posts: [], error: null });
      },
    }),
    {
      name: 'auth',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ user: s.user, token: s.token }),
      onRehydrateStorage: () => () => {
        useAuthStore.setState({ hasHydrated: true });
      },
    },
  ),
);
