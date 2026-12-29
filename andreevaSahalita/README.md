Андреева Сахалита

ФИО: Андреева Сахалита
Группа: ИВТ-23-2
Контакт: 89841134608

Лаба 2
- WelcomeScreen
- Bottom Tabs (3 вкладки: Welcome, Counter, About)
- CounterScreen на useState
- SPECS/lab-usestate.md

Лаба 3
- NameScreen (Controlled TextInput)
- TimerScreen (useEffect)
- SPECS/lab-textinput.md
- SPECS/lab-useeffect.md

Лаба 4
- POST поста (`createPost` в `api.ts`)
- `CreatePostScreen`: два поля (title, content) → публикация
- Поля controlled (`value` + `onChangeText`), пустые не уходят
- Кнопка неактивна во время `sending`, текст «Отправка…»
- Успех → поля очищаются, Alert «Готово», пост виден в списке
- Ошибка → Alert с текстом ошибки
- Список обновляется через `useFocusEffect` / pull-to-refresh
- `SPECS/lab-create-post.md`
- Чем пользовался (ИИ / сам): сам + ИИ для подсказок

Лаба 5
- PUT поста (`updatePost` в api.ts)
- EditPostScreen: поля заполнены → сохранение
- DELETE своего поста (`deletePost`, Alert «Точно удалить?»)
- Кнопки «Изменить» / «Удалить» только на своих постах (`isMine`)
- После правки и удаления список обновляется

Лаба 6
- Dev client: `expo run:ios`, plugin llama.rn, New Architecture
- Полифиллы для AI SDK
- ChatScreen: автозагрузка Llama (Qwen 0.5B)
- streamText + fallback generateText
- SPECS/lab-chat-llama.md

Лаба 7
- zustand: store/authStore.ts (persist в AsyncStorage)
- store/postsStore.ts: fetch / add / edit / remove
- Навигация по token из стора, экран загрузки до гидрации
- Селекторы вместо useStore() целиком
- SPECS/lab-auth-store.md, SPECS/lab-posts-store.md