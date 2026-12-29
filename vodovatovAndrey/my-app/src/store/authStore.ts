
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  loginUser,
  registerUser,
  type User,
} from '../../services/authApi';
import { usePostsStore } from './postsStore';

type AuthState = {
  user: User | null;
  token: string | null;
  hasHydrated: boolean;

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

      login: async (email, password) => {
        const result = await loginUser(email, password);

        set({
          user: result.user,
          token: result.token,
        });
      },

      register: async (email, password) => {
        const result = await registerUser(email, password);

        set({
          user: result.user,
          token: result.token,
        });
      },

      logout: () => {
        set({
          user: null,
          token: null,
        });
         usePostsStore.setState({
            posts: [],
            error: null,
        });
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),

      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),

      onRehydrateStorage: () => () => {
        useAuthStore.setState({ hasHydrated: true });
      },
    },
  ),
);
