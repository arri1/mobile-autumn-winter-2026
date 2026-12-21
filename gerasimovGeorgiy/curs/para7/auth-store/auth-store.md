# Пара 7 · Лаба 1: стор авторизации

**Цель:** токен и пользователь живут в `useAuthStore`. Экран входа вызывает `login()`, навигация сама показывает нужные экраны, после перезапуска пользователь остаётся залогинен.

Нужно: экраны входа/регистрации и функции `login`/`register` из `api.ts` (прошлая пара). Если вход был заглушкой — экшен работает так же, просто без запроса.

```bash
npx expo install zustand @react-native-async-storage/async-storage
```

---

## Спека — `SPECS/lab-auth-store.md`

```text
Цель: состояние авторизации хранится в глобальном сторе Zustand.

Стек: Expo + TypeScript, zustand, zustand/middleware persist, AsyncStorage.
Стор: store/authStore.ts — useAuthStore { user, token, hasHydrated, login(), register(), logout() }.
Поведение:
- login/register вызывают API, при успехе кладут user и token в стор;
- при ошибке экшен бросает ошибку, экран показывает Alert;
- token сохраняется между запусками (persist, только user+token);
- пока стор не восстановлен (hasHydrated=false) — экран загрузки;
- token есть → основные табы, нет → экран входа;
- logout очищает стор, приложение возвращается на вход.
Ограничения: компоненты читают стор только через селекторы. Токен не прокидывается через props/params.
Готово, если: вход → перезапуск приложения → всё ещё залогинен; logout → экран входа.
Не делаем: refresh-токены, роли.
```

---

## Код — `store/authStore.ts`

```ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as api from '../api';

type User = { id: number; username: string };

type AuthState = {
  user: User | null;
  token: string | null;
  hasHydrated: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      hasHydrated: false,
      login: async (username, password) => {
        const { user, token } = await api.login(username, password);
        set({ user, token });
      },
      register: async (username, password) => {
        const { user, token } = await api.register(username, password);
        set({ user, token });
      },
      logout: () => set({ user: null, token: null }),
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
```

> Поля `user`/`token` подгони под то, что реально возвращает твой `api.login`.

---

## Навигация по токену — `App.tsx`

```tsx
const token = useAuthStore((s) => s.token);
const hasHydrated = useAuthStore((s) => s.hasHydrated);

if (!hasHydrated) return <ActivityIndicator style={{ flex: 1 }} />;

return (
  <NavigationContainer>
    {token ? <MainTabs /> : <AuthStack />}
  </NavigationContainer>
);
```

Никаких `navigation.navigate('Home')` после входа — сменился `token`, сменилось дерево экранов.

(expo-router: то же условие в `app/_layout.tsx` + `<Redirect href="/login" />`.)

---

## Экран входа

```tsx
const login = useAuthStore((s) => s.login);
const [username, setUsername] = useState('');   // поля формы — локальный state
const [password, setPassword] = useState('');
const [busy, setBusy] = useState(false);

const onSubmit = async () => {
  setBusy(true);
  try {
    await login(username, password);
  } catch (e) {
    Alert.alert('Ошибка входа', String(e));
  } finally {
    setBusy(false);
  }
};
```

## Logout — на профиле или в шапке

```tsx
const logout = useAuthStore((s) => s.logout);
const user = useAuthStore((s) => s.user);

<Text>Привет, {user?.username}</Text>
<Button title="Выйти" onPress={logout} />
```

## Токен в запросах — `api.ts`

```ts
import { useAuthStore } from './store/authStore';

function authHeaders() {
  const token = useAuthStore.getState().token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}
```

---

## Проверка

- [ ] Вход → табы; перезапуск Expo Go → всё ещё табы
- [ ] Выйти → экран входа, перезапуск → экран входа
- [ ] Неверный пароль → Alert, приложение не падает
- [ ] Токен нигде не передаётся через props/params
