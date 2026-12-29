
import { create } from 'zustand';
import * as api from '../../api';
import type { Post } from '../../api';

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

  // Получение всех постов
  fetchPosts: async () => {
    if (get().loading) return;

    set({ loading: true, error: null });

    try {
      const posts = await api.getPosts();

      set({
        posts,
        loading: false,
      });
    } catch (e) {
      set({
        error: 'Не удалось загрузить посты',
        loading: false,
      });
    }
  },

  // Создание поста
  addPost: async (title, content) => {
    const created = await api.createPost(title, content);

    set((state) => ({
      posts: [created, ...state.posts],
    }));
  },

  // Редактирование поста
  editPost: async (id, title, content) => {
    const updated = await api.updatePost(id, title, content);

    set((state) => ({
      posts: state.posts.map((post) =>
        post.id === id ? updated : post
      ),
    }));
  },

  // Удаление поста
  removePost: async (id) => {
    await api.deletePost(id);

    set((state) => ({
      posts: state.posts.filter((post) => post.id !== id),
    }));
  },
}));
