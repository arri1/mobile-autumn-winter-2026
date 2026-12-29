import { create } from 'zustand';
import { persist, createJSONStorage, StateStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';
import { loginUser, registerUser, User } from '../api';
import { usePostsStore } from './postsStore';

// Кастомный адаптер SecureStore для Zustand persist
const secureStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return await SecureStore.getItemAsync(name);
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await SecureStore.setItemAsync(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await SecureStore.deleteItemAsync(name);
  },
};

type AuthState = {
  user: User | null;
  token: string | null;
  hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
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

      setHasHydrated: (state) => set({ hasHydrated: state }),

      login: async (email, password) => {
        const data = await loginUser(email, password);
        set({ user: data.user, token: data.token });
      },

      register: async (email, password) => {
        const data = await registerUser(email, password);
        set({ user: data.user, token: data.token });
      },

      logout: () => {
        usePostsStore.getState().resetPosts();
        set({ user: null, token: null });
      },
    }),
    {
      name: 'auth-secure-storage', // ключ в SecureStore (только буквы, цифры, ., -, _)
      storage: createJSONStorage(() => secureStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
