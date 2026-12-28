import { Alert, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { persist, type PersistStorage } from 'zustand/middleware';
import { ApiError, authenticate, bindSession, verify } from '../auth';
import { usePostsStore } from './postsStore';

type SessionData = { user: { login: string; name: string } | null; token: string | null };
type AuthState = SessionData & {
  hasHydrated: boolean;
  notice: string;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  setName: (name: string) => void;
  logout: () => void;
};

const web = Platform.OS === 'web';
const expired = 'Срок сеанса истёк. Войдите снова.';
const storage: PersistStorage<SessionData> = {
  async getItem(key) {
    const raw = web ? sessionStorage.getItem(key) : await SecureStore.getItemAsync(key);
    if (!raw) return null;
    // До перехода на Zustand под тем же ключом хранился только токен.
    const saved: SessionData = raw.startsWith('{') ? JSON.parse(raw) : { token: raw, user: null };
    if (!saved.token) return null;
    const { login } = await verify(saved.token);
    return { state: { token: saved.token, user: { login, name: saved.user?.name ?? '' } } };
  },
  async setItem(key, { state }) {
    try {
      if (!state.token) {
        await storage.removeItem(key);
        return;
      }
      const value = JSON.stringify(state);
      if (web) sessionStorage.setItem(key, value);
      else await SecureStore.setItemAsync(key, value);
    } catch {
      const message = state.token
        ? 'Сеанс не сохранён. При следующем запуске войдите снова.'
        : 'Не удалось удалить токен. Очистите данные приложения.';
      if (web) globalThis.alert(message);
      else Alert.alert('Ошибка хранения', message);
    }
  },
  async removeItem(key) {
    if (web) sessionStorage.removeItem(key);
    else await SecureStore.deleteItemAsync(key);
  },
};

export const useAuthStore = create<AuthState>()(persist((set) => {
  async function enter(action: 'login' | 'register', email: string, password: string, name = '') {
    const { login, token } = await authenticate(action, email, password);
    await set({ user: { login, name: name.trim() }, token, notice: '' });
  }
  return {
    user: null, token: null, hasHydrated: false, notice: '',
    login: (email, password) => enter('login', email, password),
    register: (email, password, name) => enter('register', email, password, name),
    setName: name => set(s => s.user ? { user: { ...s.user, name } } : {}),
    logout: () => set({ user: null, token: null, notice: '' }),
  };
}, {
  name: 'teacher.rozhin.token',
  storage,
  partialize: ({ user, token }) => ({ user, token }),
  skipHydration: true,
  onRehydrateStorage: () => (_, error) => {
    const invalid = error instanceof ApiError && [401, 403].includes(error.status);
    const notice = invalid ? expired : error ? 'Не удалось восстановить сеанс. Войдите снова.' : '';
    useAuthStore.setState({ hasHydrated: true, notice });
  },
}));

bindSession(
  () => useAuthStore.getState().token ?? '',
  () => useAuthStore.setState({ user: null, token: null, notice: expired }),
);
useAuthStore.subscribe((state, previous) => {
  if (state.token !== previous.token) usePostsStore.getState().reset();
});

