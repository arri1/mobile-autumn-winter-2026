import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { ApiError, configureAccessTokenProvider, getCurrentUser, login as apiLogin, register as apiRegister } from '../api';
import type { User } from '../api';
import { secureStoreStorage } from '../auth/tokenStorage';

type AuthState = {
  user: User | null;
  token: string | null;
  hasHydrated: boolean;
  restoreError: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  retryRestore: () => Promise<void>;
  restoreSession: () => Promise<void>;
};

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

let updateAuthState: (state: Partial<AuthState>) => void = () => undefined;

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => {
      updateAuthState = set;
      return {
        user: null,
        token: null,
        hasHydrated: false,
        restoreError: null,
        login: async (email, password) => {
          const result = await apiLogin({ email, password });
          set({ user: result.user, token: result.token, restoreError: null });
        },
        register: async (email, password) => {
          const result = await apiRegister({ email, password });
          set({ user: result.user, token: result.token, restoreError: null });
        },
        logout: async () => {
          set({ user: null, token: null, restoreError: null });
          await secureStoreStorage.removeItem('auth');
        },
        retryRestore: async () => {
          set({ hasHydrated: false });
          await get().restoreSession();
        },
        restoreSession: async () => {
          const token = get().token;
          if (!token) {
            set({ user: null, hasHydrated: true, restoreError: null });
            return;
          }

          set({ restoreError: null });
          try {
            const user = await getCurrentUser();
            set({ user, hasHydrated: true, restoreError: null });
          } catch (error) {
            if (error instanceof ApiError && (error.status === 401 || error.status === 404)) {
              set({ user: null, token: null, hasHydrated: true, restoreError: null });
              return;
            }
            set({
              hasHydrated: true,
              restoreError: errorMessage(error, 'Не удалось восстановить сессию'),
            });
          }
        },
      };
    },
    {
      name: 'auth',
      storage: createJSONStorage(() => secureStoreStorage),
      partialize: (state) => ({ token: state.token }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          updateAuthState({
            hasHydrated: true,
            restoreError: errorMessage(error, 'Не удалось прочитать сохранённую сессию'),
          });
        } else if (state?.token) {
          void state.restoreSession();
        } else {
          updateAuthState({ user: null, token: null, hasHydrated: true, restoreError: null });
        }
      },
    },
  ),
);

configureAccessTokenProvider(() => useAuthStore.getState().token);
