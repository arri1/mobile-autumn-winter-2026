## Информация о студенте
- **ФИО:** Слепцов Артём
- **Группа:** ФИИТ-23

## Выполненные лабораторные работы

### Lab 0 — Hello World
- [x] Expo + TypeScript скелет
- [x] Запуск на iOS / Android / Web

### Lab 1 — Welcome + Bottom Tabs
- [x] WelcomeScreen с заголовком, подзаголовком, кнопкой → Alert
- [x] Bottom Tabs с 3 вкладками (Welcome, Counter, About)
- [x] Навигация между вкладками

### Lab 2 — useState счётчик
- [x] Экран-счётчик с кнопками +, −, Reset
- [x] Защита от ухода в минус (Math.max)
- [x] Функциональная форма setState

### Lab 3
- [x] Лаба useState: CounterScreen в Tabs (`SPECS/lab-usestate.md`)
- [x] Controlled TextInput — NameScreen (`SPECS/lab-textinput.md`)
- [x] Лаба useEffect: таймер с cleanup (`SPECS/lab-useeffect.md`)
- [x] API: `api.ts` с `getPosts()` и `getPost(id)`
- [x] Просмотр списка постов — PostsScreen (`SPECS/lab-posts.md`)
- [x] Просмотр одного поста — PostViewScreen (`SPECS/lab-post-view.md`)

### Lab 4
- [x] Добавление поста - CreatePostScreen
- [x] Редактирование, удаление поста - по нажатию на пост

### Дополнительно: Дизайн и UI
- Единая тема и цветовая палитра
- Единый шрифт Manrope
- Иконки в навигации
- Подключенные для дизайна новые зависимости: `@expo/vector-icons`, `expo-font`, `@expo-google-fonts/manrope`.

### Lab 5 — Login / Registration UI
- [x] LoginScreen и RegisterScreen
- [x] Локальная валидация и показ пароля
- [x] Переходы между экранами «Войти»/«Регистрация» и «Продолжить без входа»
- [x] Связь с бэкендам не реализована

### Lab 6 — Auth Backend
- [x] Логин / регистрация подключены к API
- [x] Сохранение токена после авторизации, проверка через эндпоинт /auth/me
- [x] Данные пользователя отображаются в «О нас»
- [x] Выход из аккаунт очищает токен
- [x] «Продолжить без входа» убрано

### Lab 7 — on-device LLM
- [x] Экран ChatScreen с локальной моделью Gemma 3 270M
- [x] Автоматическая загрузка модели
- [x] Генерация ответов через Vercel AI SDK
- [x] Возможность остановить генерацию и очистить диалог
- [x] Сохранение истории чата для каждого пользователя
- [x] Доступ к чату только после авторизации

## Пара 2 — материалы
- Тема: JSX / компоненты, Welcome-экран, Bottom Tabs
- Что сделано: WelcomeScreen, CounterScreen, AboutScreen, табы
- Замечания после ревью: вынесен Tab наверх, убраны лишние импорты

## Пара 3 — материалы
- Тема: useState, экран-счётчик
- Что сделано: CounterScreen с тремя кнопками и защитой от минуса
- Спека: `mobile-app/SPECS/lab-usestate.md`

## Пара 6 — локальный ИИ-чат
- Тема: on-device LLM в React Native
- Что сделано: вкладка Chat, автозагрузка Gemma 3 270M, потоковая генерация ответов, остановка генерации и сохранение истории
- Стек: llama.rn, @react-native-ai/llama, Vercel AI SDK, AsyncStorage
- Платформа: Android, нативная сборка Expo
- Использование ИИ: Codex