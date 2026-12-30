# Свинобоев Артем

- **ФИО:** Свинобоев Артем Альбертович
- **Группа:** ИВТ-23-2
- **Email:** batteryofsprunk@gmail.com
- **GitHub:** [@KapaSique](https://github.com/KapaSique)
- **Зачем мне мобильная разработка:** приложение в портфолио → стажировка → первая работа

## ИИ на курсе

- **Чем пользуюсь:** Codex, Claude, DeepSeek V4 Pro (через API)
- **Чему научился на 1 паре:** промпт «напиши приложение со счётчиком» даёт случайный код на случайном стеке; промпт со стеком (Expo + TypeScript + useState), ограничениями и критериями готовности — то, что нужно. Поэтому сначала спека (SDD), потом код: спеки лежат в [`my-app/SPECS/`](./my-app/SPECS)
- **Правило:** код на защите объясняю я

## Проекты

- [`my-app/`](./my-app) — учебное приложение курса: все лабы — вкладки одного приложения.
- [`price-aggregator/`](./price-aggregator) — **Агрегатор цен**, мобильное приложение: карта магазинов (MapLibre + OpenStreetMap), каталог с КБЖУ, сканер чеков и штрихкодов, корзина с расчётом оптимального маршрута. Expo Router, TanStack Query, Zustand, Jest. Подробности, скриншоты и запуск — в [его README](./price-aggregator/README.md).

### Запуск `my-app`

```bash
cd svinoboevArtem/my-app
npm install
npx expo start
```

Отсканировать QR-код из терминала: на Android — в приложении **Expo Go**, на iOS — камерой телефона.
Телефон и компьютер должны быть в одной Wi-Fi сети.

Посты грузятся с сервера курса по HTTP — запускать в Expo Go, не в браузере (CORS).

Вкладка «Чат» (пара 6) в Expo Go не работает, нужен нативный билд: `npx expo run:ios`. При первом открытии чата скачивается модель (491 МБ).

Без сервера курса приложение можно погонять на локальном: `node scripts/mock-server.mjs`, потом `EXPO_PUBLIC_API_URL=http://localhost:8088/api/v1 npx expo start`.

### Скриншоты `my-app`

Симуляторы iPhone 17 и 17 Pro, нативный билд. Посты на скриншотах с локального сервера (`scripts/mock-server.mjs`).

| Главная | Счётчик | Имя | Эффекты |
| --- | --- | --- | --- |
| ![Welcome](my-app/docs/screenshots/welcome.jpg) | ![Счётчик](my-app/docs/screenshots/counter.jpg) | ![TextInput](my-app/docs/screenshots/name.jpg) | ![useEffect](my-app/docs/screenshots/effects.jpg) |

| Посты | Свой пост | Новый пост | Тёмная тема |
| --- | --- | --- | --- |
| ![Список постов](my-app/docs/screenshots/posts.jpg) | ![Просмотр поста](my-app/docs/screenshots/post.jpg) | ![Форма поста](my-app/docs/screenshots/post-form.jpg) | ![Тёмная тема](my-app/docs/screenshots/dark.jpg) |

| Чат | О себе | Вход |
| --- | --- | --- |
| ![Чат](my-app/docs/screenshots/chat.jpg) | ![О себе](my-app/docs/screenshots/about.jpg) | ![Вход](my-app/docs/screenshots/auth.jpg) |

### Структура `my-app`

```text
my-app/
├── App.tsx                    # вход или вкладки по токену, стек внутри «Постов»
├── SPECS/                     # спеки (SDD) на каждую лабу
├── plugins/withScene.js       # без него сборка падает на iOS 27
├── scripts/mock-server.mjs    # локальный сервер вместо курсового
└── src/
    ├── api.ts                 # запросы к серверу: вход и посты
    ├── llm.ts                 # модель: скачать, загрузить, спросить
    ├── store/                 # Zustand: authStore, postsStore, chatStore, liveStore, settingsStore
    ├── ui/                    # свои компоненты: Button, TextField, Section, Item, Banner…
    ├── theme.ts               # цвета, отступы и шрифты из Astryx, светлая и тёмная тема
    ├── navigation/types.ts    # типы параметров навигации
    └── screens/               # Auth, Welcome, Counter, Name, Timer, Posts, PostView, PostForm, Chat, About
```

## Пара 1

- [x] Fork, папка `svinoboevArtem`, README, PR — смёржен ([#4](https://github.com/arri1/mobile-autumn-winter-2026/pull/4))
- [x] Expo-проект `my-app` (SDK 57, `blank-typescript`) запускается в Expo Go
- [x] Блок «ИИ на курсе» (выше)
- [x] Мини-спека счётчика: [`SPECS/lab-01.md`](./my-app/SPECS/lab-01.md)

## Пара 2

- Сделал Welcome-экран: заголовок, ФИО и группа, кнопка «Начать» переводит на вкладку «Счётчик» ([`SPECS/lab-welcome.md`](./my-app/SPECS/lab-welcome.md))
- Подключил Bottom Tabs (React Navigation 7): Главная / Счётчик / Имя / Эффекты / Посты / О себе, у вкладок иконки
- Экраны разложены по `src/screens/`, в `App.tsx` только навигация
- Плюсы из ДЗ: иконки табов (`tabBarIcon`), отдельный экран «О себе» с ФИО и группой
- Чем пользовался: писал по раздаткам курса, ИИ (Claude) — для ревью и типизации навигации

## Пара 3

- [x] Лаба useState: CounterScreen в Tabs ([`SPECS/lab-usestate.md`](./my-app/SPECS/lab-usestate.md))
- [x] Controlled TextInput: NameScreen ([`SPECS/lab-textinput.md`](./my-app/SPECS/lab-textinput.md))
- [x] Лаба useEffect: таймер с cleanup **и** фейковая загрузка списка ([`SPECS/lab-useeffect.md`](./my-app/SPECS/lab-useeffect.md))
- [x] Просмотр списка постов: loading / error + «Повторить» / «Постов нет», pull-to-refresh ([`SPECS/lab-posts.md`](./my-app/SPECS/lab-posts.md))
- [x] Просмотр одного поста: стек внутри вкладки, с пары 7 пост берётся из стора ([`SPECS/lab-post-view.md`](./my-app/SPECS/lab-post-view.md))

## Пара 4

- [x] POST поста (`createPost` в `api.ts`)
- [x] форма создания: заголовок и текст, оба поля controlled
- [x] пустое не отправляется, пока идёт запрос кнопка неактивна («Отправка…»)
- [x] после публикации поля очищаются и пост сразу виден в списке
- [x] фамилия дописывается в заголовок сама, база общая
- спека: [`SPECS/lab-create-post.md`](./my-app/SPECS/lab-create-post.md)

## Пара 5

- [x] PUT поста (`updatePost` в `api.ts`)
- [x] правка в той же форме, что создание: поля сразу заполнены текущим постом
- [x] DELETE своего поста (`deletePost`), перед удалением Alert «Точно удалить?»
- [x] кнопки «Изменить» / «Удалить» только на своих постах (`isMine`, `MY_SURNAME`)
- [x] после правки и удаления список обновляется сам
- спеки: [`SPECS/lab-edit-post.md`](./my-app/SPECS/lab-edit-post.md), [`SPECS/lab-delete-post.md`](./my-app/SPECS/lab-delete-post.md)

## Пара 6

- [x] проект под dev client: плагин `llama.rn` в `app.json`, `npm run ios` = `npx expo run:ios`
- [x] полифиллы для AI SDK (`src/polyfills.ts`)
- [x] вкладка «Чат»: Llama (Qwen 0.5B) скачивается и загружается сама при открытии
- [x] ответ приходит стримом (`streamText`), если стрим пустой — `generateText`
- [x] никаких облачных моделей, всё считается на телефоне
- спека: [`SPECS/lab-chat-llama.md`](./my-app/SPECS/lab-chat-llama.md)
- чем пользовался: раздатка пары 6 и учебное приложение препода как образец

## Пара 7

- [x] zustand: `src/store/authStore.ts`, вход сохраняется через `persist`, токен лежит в SecureStore
- [x] `src/store/postsStore.ts`: fetch / add / edit / remove, список обновляется без повторного GET
- [x] вкладки или экран входа выбираются по `token` из стора, до чтения памяти показывается загрузка
- [x] вход и регистрация по email на сервере курса, «Выйти» на вкладке «О себе»
- [x] из стора беру только нужное поле: `usePostsStore((s) => s.posts)`, а не `usePostsStore()` целиком, чтобы экран не перерисовывался зря
- [x] поправил пару 6: в Expo Go чат не грузится, вместо него подсказка
- спеки: [`SPECS/lab-auth-store.md`](./my-app/SPECS/lab-auth-store.md), [`SPECS/lab-posts-store.md`](./my-app/SPECS/lab-posts-store.md)
- чем пользовался: раздатка пары 7, исходники go-server, ИИ (Claude)

## Новый дизайн

- Старый внешний вид убрал и собрал заново, попроще. Цвета, отступы и скругления взял из дизайн-системы [Astryx](https://www.npmjs.com/package/@astryxdesign/core). Сама библиотека только для веба, поэтому компоненты в `src/ui/` написал на обычных `View`, `Text` и `Pressable`
- Тема: светлая, тёмная или как в системе, переключается на вкладке «О себе»
- Посты: поиск, фильтр «Мои», удаление срабатывает сразу, а если сервер отказал, пост возвращается. Без сети видно посты с прошлого раза
- Форма: предупреждает, если уйти с несохранённым текстом, ошибка видна прямо в форме
- Чат: «Стоп», «Повторить», история хранится на телефоне, долгое нажатие копирует ответ
- Запросы: ответа жду 15 секунд, потом показываю ошибку
- Чем пользовался: документация Astryx, ИИ (Claude)

## Дополнительно

- [x] Типизированная навигация без `any`, текст ошибки сервера (`{ "error": … }`) показывается пользователю
- [x] Отдельный проект «Агрегатор цен» — [`price-aggregator/`](./price-aggregator)

## Лабораторные

| № | Тема | Статус |
|---|------|--------|
| 0 | Стартовый Expo-проект, README | ✅ |
| 1 | Мини-спека счётчика (SDD), блок «ИИ на курсе» | ✅ |
| 2 | Welcome + Bottom Tabs | ✅ |
| 3 | useState, TextInput, useEffect, список и просмотр постов | ✅ |
| 4 | Создание поста (POST) | ✅ |
| 5 | Редактирование и удаление своих постов (PUT, DELETE) | ✅ |
| 6 | Чат с Llama на устройстве | ✅ |
| 7 | Zustand: стор авторизации и стор постов | ✅ |
| + | Агрегатор цен (карта, каталог, сканер, маршрут) | ✅ |
