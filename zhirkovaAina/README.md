## Пара 3
- [x] Лаба useState: CounterScreen в Tabs (`SPECS/lab-usestate.md`)
- [x] Controlled TextInput — NameScreen (`SPECS/lab-textinput.md`)
- [x] Лаба useEffect: таймер с cleanup (`SPECS/lab-useeffect.md`)
- [x] Просмотр списка постов: GET /posts (`SPECS/lab-posts.md`)
- [x] Просмотр одного поста: GET /posts/{id} (`SPECS/lab-post-view.md`)
- [x] CRUD постов: создание, редактирование и удаление
## Что умеет приложение
- **Counter** — `+`, `−`, `Reset`; `−` не уходит ниже 0.
- **Name** — controlled `TextInput`, приветствие меняется при вводе.
- **Timer** — секунды с момента открытия экрана, `clearInterval` при уходе.
- **Posts** — список постов с сервера (`loading` / `error` / пусто).
- **PostView** — заголовок, дата, текст; отдельный запрос `getPost(id)`.
- **PostForm** — создание нового поста и редактирование существующего (POST и PUT).
- **Удаление поста** — кнопка в PostView с подтверждением (DELETE).