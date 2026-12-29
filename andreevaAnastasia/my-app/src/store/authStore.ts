import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { authenticate, bindSession, verify } from '../auth';
import { usePostsStore } from './postsStore';

type AuthState = {
  user: { email: string; name: string } | null;
  token: string | null;
  hasHydrated: boolean;
  notice: string;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  setName: (name: string) => void;
  logout: (notice?: string) => void;
};

const key = 'teacher.andreeva.token';
const storage: StateStorage = {
  async getItem(name) {
    const raw = Platform.OS === 'web' ? sessionStorage.getItem(name) : await SecureStore.getItemAsync(name);
    // В паре 6 под этим ключом лежал только токен.
    return raw && !raw.startsWith('{') ? JSON.stringify({ state: { token: raw }, version: 0 }) : raw;
  },
  async setItem(name, value) {
    try {
      if (!JSON.parse(value).state.token) await storage.removeItem(name);
      else if (Platform.OS === 'web') sessionStorage.setItem(name, value);
      else await SecureStore.setItemAsync(name, value);
    } catch {
      console.warn('Не удалось обновить сохранённый сеанс.');
    }
  },
  async removeItem(name) {
    if (Platform.OS === 'web') sessionStorage.removeItem(name);
    else await SecureStore.deleteItemAsync(name);
  },
};

export const useAuthStore = create<AuthState>()(persist((set) => ({
  user: null, token: null, hasHydrated: false, notice: '',
  async login(email, password) {
    const session = await authenticate('login', email, password);
    set({ user: { email: session.login, name: '' }, token: session.token, notice: '' });
  },
  async register(email, password, name) {
    const session = await authenticate('register', email, password);
    set({ user: { email: session.login, name: name.trim() }, token: session.token, notice: '' });
  },
  setName(name) {
    set(({ user }) => ({ user: user && { ...user, name } }));
  },
  logout(notice = '') {
    usePostsStore.getState().reset();
    set({ token: null, user: null, notice });
  },
}), {
  name: key,
  storage: createJSONStorage(() => storage),
  partialize: ({ user, token }) => ({ user, token }),
  skipHydration: true,
  onRehydrateStorage: () => (_, error) => {
    if (error) useAuthStore.getState().logout('Не удалось прочитать сеанс.');
  },
}));

bindSession(() => useAuthStore.getState().token, () =>
  useAuthStore.getState().logout('Срок сеанса истёк. Войдите снова.'));

async function restore() {
  try {
    await useAuthStore.persist.rehydrate();
    const { user, token } = useAuthStore.getState();
    if (token) {
      const profile = await verify(token);
      useAuthStore.setState({ user: { email: profile.login, name: user?.name ?? '' } });
    }
  } catch {
    if (useAuthStore.getState().token) useAuthStore.getState().logout('Не удалось восстановить сеанс. Войдите снова.');
  } finally {
    useAuthStore.setState({ hasHydrated: true });
  }
}
void restore();
