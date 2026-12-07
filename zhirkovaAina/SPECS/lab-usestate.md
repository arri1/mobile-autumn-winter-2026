Цель: экран-счётчик на useState.
- Стек: Expo + TypeScript.
- Экран CounterScreen на отдельной вкладке (Counter).
- UI: число по центру; кнопки +, −, Reset.
- Поведение: старт 0; − не ниже 0; Reset → 0.
- Ограничения: только useState + StyleSheet; без библиотек.
- Готово, если: три кнопки работают, экран в Tabs, код объясним.
- Не делаем: AsyncStorage, сервер, анимации, Redux/Zustand.

# lab-post-view
Цель: экран PostViewScreen показывает один пост с API курса.
- Стек: Expo + TypeScript, fetch, useEffect, useState.
- Источник: GET /api/v1/posts/{id} (getPost из api.ts).
- Навигация: тап по карточке в списке → экран поста (id из route.params).
- UI: заголовок, полный текст, дата; кнопка «Назад».
- Состояния: loading → ActivityIndicator; ошибка / 404 → текст + «Назад».
- Готово, если: в Expo Go открывается конкретный пост, id берётся из навигации.
- Не делаем: создание, редактирование, удаление.

# lab-posts
Цель: экран PostsScreen показывает посты с API курса.
- Стек: Expo + TypeScript, fetch, useEffect, useState, FlatList.
- Источник: GET /api/v1/posts (getPosts из api.ts).
- UI: карточка = заголовок (жирный) + текст + дата.
- Состояния: loading → ActivityIndicator; error → текст + «Повторить»; пусто → «Постов нет».
- Навигация: тап по карточке → PostView с { id }.
- Готово, если: список грузится в Expo Go, есть все три состояния, вкладка Posts.
- Не делаем: create/update/delete, авторизацию, axios/react-query.

