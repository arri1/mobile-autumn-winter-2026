import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import * as api from '../api';
import type { Post, PostInput } from '../api';

type PostsState = {
  posts: Post[];
  fetchedAt: string | null; // когда список последний раз пришёл с сервера
  loading: boolean;
  error: string | null;
  fetchPosts: () => Promise<void>;
  addPost: (input: PostInput) => Promise<void>;
  editPost: (id: number, input: PostInput) => Promise<void>;
  removePost: (id: number) => Promise<void>;
  clear: () => void; // при выходе из аккаунта
};

// Пока список едет с сервера, я могу успеть что-то поменять, и ответ придёт уже устаревшим.
// Поэтому помню свои изменения и накладываю их поверх ответа.
const changed = new Map<number, Post>(); // созданные и исправленные с начала загрузки
const removed = new Set<number>(); // удалённые и те, что удаляются прямо сейчас

// Номер входа. После выхода из аккаунта ответы на старые запросы уже никому не нужны.
let session = 0;

export const usePostsStore = create<PostsState>()(
  persist(
    (set, get) => ({
      posts: [],
      fetchedAt: null,
      loading: false,
      error: null,

      fetchPosts: async () => {
        if (get().loading) return;
        const started = session;
        changed.clear();
        set({ loading: true });
        try {
          const fresh = await api.getPosts();
          if (started !== session) return;
          const missing = [...changed.values()].filter((p) => !fresh.some((f) => f.id === p.id));
          const posts = [...missing.reverse(), ...fresh.map((p) => changed.get(p.id) ?? p)];
          set({
            posts: posts.filter((p) => !removed.has(p.id)),
            fetchedAt: new Date().toISOString(),
            error: null,
            loading: false,
          });
        } catch (e) {
          if (started !== session) return;
          // прошлый список не трогаю, его ещё можно читать
          set({ error: e instanceof Error ? e.message : 'Не удалось загрузить', loading: false });
        }
      },

      // после запроса правлю список прямо в сторе, заново его не качаю
      addPost: async (input) => {
        const started = session;
        const created = await api.createPost(input);
        if (started !== session) return;
        changed.set(created.id, created);
        // список мог догнать нас и уже привезти этот пост
        set((s) => ({ posts: [created, ...s.posts.filter((p) => p.id !== created.id)] }));
      },

      editPost: async (id, input) => {
        const started = session;
        const updated = await api.updatePost(id, input);
        if (started !== session) return;
        changed.set(id, updated);
        set((s) => ({ posts: s.posts.map((p) => (p.id === id ? updated : p)) }));
      },

      // Пост исчезает сразу, а если сервер отказал, возвращается на место.
      removePost: async (id) => {
        const started = session;
        const before = get().posts;
        removed.add(id);
        set({ posts: before.filter((p) => p.id !== id) });
        try {
          await api.deletePost(id);
        } catch (e) {
          removed.delete(id);
          if (started !== session) return;
          set((s) => ({ posts: putBack(s.posts, before, id) }));
          throw e;
        }
      },

      clear: () => {
        session += 1;
        set({ posts: [], fetchedAt: null, loading: false, error: null });
      },
    }),
    {
      name: 'posts',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ posts: s.posts, fetchedAt: s.fetchedAt }),
    },
  ),
);

// Список за это время мог обновиться, поэтому место ищу по соседу снизу, а не по номеру.
function putBack(posts: Post[], before: Post[], id: number): Post[] {
  const index = before.findIndex((p) => p.id === id);
  if (index < 0 || posts.some((p) => p.id === id)) return posts;
  const next = before.slice(index + 1).find((p) => posts.some((q) => q.id === p.id));
  const at = next ? posts.findIndex((p) => p.id === next.id) : posts.length;
  return [...posts.slice(0, at), before[index], ...posts.slice(at)];
}
