import { create } from 'zustand';
import * as api from '../api';
import type { Post, PostInput } from '../api';

type PostsState = {
  posts: Post[];
  loading: boolean;
  error: string | null;
  fetchPosts: () => Promise<void>;
  addPost: (input: PostInput) => Promise<void>;
  editPost: (id: number, input: PostInput) => Promise<void>;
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
      set({ error: e instanceof Error ? e.message : 'Не удалось загрузить', loading: false });
    }
  },

  // после запроса правлю список прямо в сторе, заново его не качаю
  addPost: async (input) => {
    const created = await api.createPost(input);
    set((s) => ({ posts: [created, ...s.posts] }));
  },

  editPost: async (id, input) => {
    const updated = await api.updatePost(id, input);
    set((s) => ({ posts: s.posts.map((p) => (p.id === id ? updated : p)) }));
  },

  removePost: async (id) => {
    await api.deletePost(id);
    set((s) => ({ posts: s.posts.filter((p) => p.id !== id) }));
  },
}));
