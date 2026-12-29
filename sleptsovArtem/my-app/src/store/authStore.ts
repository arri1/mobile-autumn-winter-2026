import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';
import { AuthUser, AuthResponse, login, register, getMe } from '../api';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  signIn(email: string, password: string): Promise<void>;
  signUp(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
}

export const useAuthStore = create<AuthState>()(persist(set => {
  async function apply(request: Promise<AuthResponse>) {
    const { token } = await request;
    const user = await getMe(token);
    try {
      await set({ token, user });
    } catch {
      await Promise.resolve(set({ token: null, user: null })).catch(() => undefined);
      throw new Error('Не удалось сохранить сессию');
    }
  }
  return {
    user: null,
    token: null,
    signIn: (email, password) => apply(login(email, password)),
    signUp: (email, password) => apply(register(email, password)),
    signOut: async () => { await set({ token: null, user: null }); },
  };
}, {
  name: 'mobile.session',
  skipHydration: true,
  storage: createJSONStorage(() => ({
    getItem: SecureStore.getItemAsync,
    setItem: (key, value) => JSON.parse(value).state.token
      ? SecureStore.setItemAsync(key, value)
      : SecureStore.deleteItemAsync(key),
    removeItem: SecureStore.deleteItemAsync,
  })),
}));
