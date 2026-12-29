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