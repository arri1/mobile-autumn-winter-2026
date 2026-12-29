# Пара 7 · Стор авторизации

```text
Цель: состояние авторизации хранится в глобальном сторе Zustand.

Стек: Expo + TypeScript, zustand, zustand/middleware persist, AsyncStorage.
Стор: src/store/authStore.ts, useAuthStore { user, token, hasHydrated, login(), register(), logout() }.
API: POST /auth/login и POST /auth/register, тело { email, password }, ответ { user, token }.
Поведение:
- login/register вызывают API, при успехе кладут user и token в стор;
- при ошибке экшен бросает ошибку, экран показывает Alert;
- token сохраняется между запусками (persist, только user+token);
- пока стор не восстановлен (hasHydrated=false), экран загрузки;
- token есть → вкладки, нет → экран входа;
- logout очищает стор, приложение возвращается на вход.
Ограничения: компоненты читают стор только через селекторы. Токен не прокидывается через props/params.
Готово, если: вход → перезапуск приложения → всё ещё залогинен; logout → экран входа.
Не делаем: refresh-токены, роли.
```

## Как устроено

- Токен лежит в SecureStore (Keychain на iOS, Keystore на Android), остальное в AsyncStorage. Токен это по сути пароль, в открытом виде его хранить не стоит.
- Вместо Alert показываю ошибку сервера плашкой над полями: её видно, пока исправляешь пароль.
- В раздатке `username`, но сервер принимает `email`, поэтому у меня email.
- После входа никуда не перехожу: в сторе появился `token`, и `App.tsx` сам показал вкладки.
- `hasHydrated` нужен, потому что AsyncStorage читается не сразу. Без него на секунду мелькает экран входа.
- `api.ts` берёт токен через `useAuthStore.getState()`: хук вне компонента вызвать нельзя.
- Токен на сервере живёт сутки. Посты сейчас работают и без него, поэтому протухший токен приложение не замечает.

Файлы: `src/store/authStore.ts`, `src/screens/AuthScreen.tsx`, `src/api.ts`, `App.tsx`, кнопка «Выйти» в `src/screens/AboutScreen.tsx`.
