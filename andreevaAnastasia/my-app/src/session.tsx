import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Platform, Text, View } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { ApiError, authenticate, bindSession, verify, type Session } from './auth';

const key = 'teacher.andreeva.token';
async function readToken() {
  return Platform.OS === 'web' ? sessionStorage.getItem(key) : SecureStore.getItemAsync(key);
}
async function storeToken(token?: string) {
  if (Platform.OS === 'web') {
    if (token) sessionStorage.setItem(key, token);
    else sessionStorage.removeItem(key);
  } else if (token) await SecureStore.setItemAsync(key, token);
  else await SecureStore.deleteItemAsync(key);
}

function useSessionState() {
  const [session, setSession] = useState<Session | null>(null);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const logout = useCallback(async () => {
    bindSession('');
    setSession(null);
    setName('');
    setLoading(true);
    try { await storeToken(); }
    catch { setNotice('Не удалось удалить токен. Очистите данные приложения.'); }
    finally { setLoading(false); }
  }, []);

  const open = useCallback((next: Session) => {
    bindSession(next.token, () => {
      setNotice('Срок сеанса истёк. Войдите снова.');
      void logout();
    });
    setSession(next);
    setNotice('');
  }, [logout]);

  useEffect(() => {
    let cancelled = false;
    async function restore() {
      try {
        const token = await readToken();
        if (!token || cancelled) return;
        const user = await verify(token);
        if (!cancelled) open(user);
      } catch (e) {
        if (cancelled) return;
        if (e instanceof ApiError && [401, 403].includes(e.status)) {
          await storeToken().catch(() => undefined);
          setNotice('Срок сеанса истёк. Войдите снова.');
        } else setNotice('Не удалось восстановить сеанс. Войдите снова.');
      } finally { if (!cancelled) setLoading(false); }
    }
    void restore();
    return () => { cancelled = true; };
  }, [open]);

  async function enter(action: 'login' | 'register', login: string, password: string, displayName = '') {
    const next = await authenticate(action, login, password);
    await storeToken(next.token);
    setName(displayName.trim());
    open(next);
  }
  return { session, enter, name, setName, logout, loading, notice };
}

const Context = createContext<ReturnType<typeof useSessionState> | null>(null);
export function SessionProvider({ children }: { children: ReactNode }) {
  const value = useSessionState();
  if (value.loading) return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: '#fff' }}>
    <ActivityIndicator size="large" />
  </View>;
  return <Context.Provider value={value}>
    {!!value.notice && <Text style={{ textAlign: 'center', paddingTop: 44 }}>{value.notice}</Text>}
    {children}
  </Context.Provider>;
}

export function useSession() {
  const value = useContext(Context);
  if (!value) throw new Error('Нет контекста сессии');
  return value;
}
