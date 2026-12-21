# Пара 7 — материалы

Тема: **глобальный стор (Zustand)**. Убираем дублирование state между экранами: авторизация и посты живут в одном месте.

Стек: [Zustand](https://github.com/pmndrs/zustand) · `zustand/middleware` (`persist`) · AsyncStorage / SecureStore

| Папка | Что внутри |
|---|---|
| [why-store](./why-store/why-store.md) | Зачем стор: prop drilling, рассинхрон экранов, что класть в стор, а что нет |
| [zustand-basics](./zustand-basics/zustand-basics.md) | `create<State>()`, селекторы, экшены, `getState()` вне компонентов |
| [auth-store](./auth-store/auth-store.md) | Лаба 1: `useAuthStore` — user/token/login/logout + persist |
| [posts-store](./posts-store/posts-store.md) | Лаба 2: `usePostsStore` — список постов и CRUD через API курса |
| [after-para7](./after-para7/after-para7.md) | ДЗ до следующей пары |

Нужно из прошлых пар: навигация (Stack/Tabs или expo-router), CRUD постов (пары 3–5), авторизация с токеном, `api.ts`.

## Порядок на паре

1. Боль: после создания/правки поста список не обновлён, токен прокидываем через props
2. Теория `why-store` + `zustand-basics` (живой пример: счётчик за 3 минуты)
3. Лаба `auth-store` вместе: переносим логин/логаут в стор, persist
4. Перерыв
5. Лаба `posts-store`: список и CRUD через стор, убираем `useFocusEffect`-перезагрузки
6. Раздать ДЗ

> Работает в **Expo Go** (Zustand — чистый JS). Установка: `npx expo install zustand @react-native-async-storage/async-storage`.
