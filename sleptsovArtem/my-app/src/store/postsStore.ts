import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as api from '../api';
import { useAuthStore } from './authStore';

interface PostsState {
  posts: api.Post[];
  owners: Record<number, number>;
  loading: boolean;
  loaded: boolean;
  error: string | null;
  fetchPosts(): Promise<void>;
  addPost(title: string, content: string): Promise<void>;
  updatePost(id: number, title: string, content: string): Promise<void>;
  removePost(id: number): Promise<void>;
}

export function countMine(state: PostsState, userId: number) {
  return state.posts.filter(p =>
    (p.user_id ?? p.author_id ?? state.owners[p.id]) === userId
  ).length;
}

const initial = { posts: [], loading: false, loaded: false, error: null };
let session = 0;
let revision = 0;
const deleting = new Set<number>();

export const usePostsStore = create<PostsState>()(persist((set, get) => ({
  ...initial,
  owners: {},
  async fetchPosts() {
    if (get().loading || deleting.size) return;
    const request = revision;
    const current = session;
    set({ loading: true, error: null });
    try {
      const posts = await api.getPosts();
      if (request === revision) set({ posts, loaded: true });
    } catch (e) {
      if (request === revision) set({ error: e instanceof Error ? e.message : 'Ошибка загрузки' });
    } finally {
      if (current === session) set({ loading: false });
    }
  },
  async addPost(title, content) {
    const current = session;
    const user = useAuthStore.getState().user;
    if (!user) throw new Error('Войдите в аккаунт');
    const post = await api.createPost(title, content);
    if (current !== session) return;
    revision++;
    set(s => ({
      posts: [post, ...s.posts.filter(p => p.id !== post.id)],
      owners: { ...s.owners, [post.id]: user.id },
      error: null,
    }));
  },
  async updatePost(id, title, content) {
    const current = session;
    const post = await api.updatePost(id, title, content);
    if (current !== session) return;
    revision++;
    set(s => ({ posts: s.posts.map(p => p.id === id ? post : p) }));
  },
  async removePost(id) {
    const current = session;
    const index = get().posts.findIndex(p => p.id === id);
    if (index < 0) return;
    const post = get().posts[index];
    deleting.add(id);
    revision++;
    set(s => ({ posts: s.posts.filter(p => p.id !== id) }));
    try {
      await api.deletePost(id);
      if (current !== session) return;
      const owners = { ...get().owners };
      delete owners[id];
      set({ owners });
    } catch (error) {
      if (current !== session) return;
      const posts = [...get().posts];
      posts.splice(index, 0, post);
      set({ posts });
      throw error;
    } finally {
      if (current === session) deleting.delete(id);
    }
  },
}), {
  name: 'mobile.postOwners',
  skipHydration: true,
  storage: createJSONStorage(() => AsyncStorage),
  partialize: s => ({ owners: s.owners }),
}));

useAuthStore.subscribe((next, prev) => {
  if (next.token === prev.token) return;
  session++;
  revision++;
  deleting.clear();
  usePostsStore.setState(initial);
});
