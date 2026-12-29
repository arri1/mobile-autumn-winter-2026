// src/store/postsStore.ts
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
      set({
        error: e instanceof Error ? e.message : 'Не удалось загрузить посты',
        loading: false,
      });
    }
  },

  addPost: async (title, content) => {
    const created = await api.createPost({ title, content });
    set((s) => ({ posts: [created, ...s.posts] }));
  },

  editPost: async (id, title, content) => {
    const updated = await api.updatePost(id, { title, content });
    set((s) => ({
      posts: s.posts.map((p) => (p.id === id ? updated : p)),
    }));
  },

  removePost: async (id) => {
    await api.deletePost(id);
    set((s) => ({
      posts: s.posts.filter((p) => p.id !== id),
    }));
  },
}));
