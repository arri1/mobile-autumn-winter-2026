# Пара 7 · Лаба 2: стор постов

**Цель:** посты хранятся в `usePostsStore`. Список, просмотр и редактирование читают из одного места; после создания/правки/удаления список обновлён сразу, без повторного GET.

API: `http://185.233.185.109:8080/api/v1/posts` — функции `getPosts`, `createPost`, `updatePost`, `deletePost` из `api.ts` (пары 3–5).

---

## Спека — `SPECS/lab-posts-store.md`

```text
Цель: список постов и CRUD работают через глобальный стор Zustand.

Стек: Expo + TypeScript, zustand, API курса.
Стор: store/postsStore.ts — usePostsStore { posts, loading, error, fetchPosts(), addPost(), editPost(), removePost() }.
Поведение:
- PostsListScreen при открытии вызывает fetchPosts, pull-to-refresh тоже;
- loading → индикатор, error → текст ошибки и кнопка «Повторить»;
- addPost: POST, новый пост добавляется в начало posts;
- editPost: PUT, пост заменяется в posts по id;
- removePost: DELETE (204, без res.json), пост убирается из posts;
- PostViewScreen берёт пост из стора по id (селектор);
- после create/edit/delete → goBack, список уже актуален.
Ограничения: экраны не вызывают fetch напрямую, только экшены стора. Селекторы, не весь стор.
Готово, если: создал/изменил/удалил пост — список обновился сразу, без перезагрузки.
Не делаем: пагинацию, оптимистичные обновления с откатом (это плюс в ДЗ).
```

---

## Код — `store/postsStore.ts`

```ts
import { create } from 'zustand';
import * as api from '../api';
import type { Post } from '../api';

type PostsState = {
  posts: Post[];
  loading: boolean;
  error: string | null;
  fetchPosts: () => Promise<void>;
  addPost: (title: string, content: string) => Promise<void>;
  editPost: (id: number, title: string, content: string) => Promise<void>;
  removePost: (id: number) => Promise<void>;
};

export const usePostsStore = create<PostsState>()((set, get) => ({
  posts: [],
  loading: false,
  error: null,

  fetchPosts: async () => {
    if (get().loading) return;
    set({ loading: true, error: null });
    try {
      const posts = await api.getPosts();
      set({ posts, loading: false });
    } catch (e) {
      set({ error: String(e), loading: false });
    }
  },

  addPost: async (title, content) => {
    const created = await api.createPost({ title, content });
    set((s) => ({ posts: [created, ...s.posts] }));
  },

  editPost: async (id, title, content) => {
    const updated = await api.updatePost(id, { title, content });
    set((s) => ({ posts: s.posts.map((p) => (p.id === id ? updated : p)) }));
  },

  removePost: async (id) => {
    await api.deletePost(id); // 204, без res.json()
    set((s) => ({ posts: s.posts.filter((p) => p.id !== id) }));
  },
}));
```

---

## Список — `PostsListScreen`

```tsx
const posts = usePostsStore((s) => s.posts);
const loading = usePostsStore((s) => s.loading);
const error = usePostsStore((s) => s.error);
const fetchPosts = usePostsStore((s) => s.fetchPosts);

useEffect(() => { fetchPosts(); }, [fetchPosts]);

if (error) return <Button title="Повторить" onPress={fetchPosts} />;

<FlatList
  data={posts}
  keyExtractor={(p) => String(p.id)}
  refreshing={loading}
  onRefresh={fetchPosts}
  renderItem={({ item }) => (
    <Pressable onPress={() => navigation.navigate('PostView', { id: item.id })}>
      <Text>{item.title}</Text>
    </Pressable>
  )}
/>
```

`useFocusEffect` с перезагрузкой больше не нужен — стор и так актуален.

## Просмотр — пост по id из стора

```tsx
const post = usePostsStore((s) => s.posts.find((p) => p.id === id));
const removePost = usePostsStore((s) => s.removePost);

if (!post) return <Text>Пост не найден</Text>;
```

Селектор возвращает один пост — экран перерисуется только когда изменится **этот** пост.

## Создание / правка

```tsx
const addPost = usePostsStore((s) => s.addPost);
// ...
await addPost(title.trim(), content.trim());
navigation.goBack();
```

Поля формы по-прежнему в `useState` — в стор уходит только результат.

## Logout чистит посты (по желанию)

```ts
logout: () => {
  set({ user: null, token: null });
  usePostsStore.setState({ posts: [] });
},
```

---

## Проверка

- [ ] Список грузится, pull-to-refresh работает
- [ ] Создал пост → назад → он сверху без перезагрузки
- [ ] Изменил → в списке и на просмотре новая версия
- [ ] Удалил → пропал из списка, в Swagger тоже нет
- [ ] В экранах нет `fetch` — только экшены стора
