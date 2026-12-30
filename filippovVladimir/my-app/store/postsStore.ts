import { create } from 'zustand';
import { createPost, deletePost, getPosts, updatePost } from '../api';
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

let fetchRevision = 0;

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Не удалось загрузить посты';
}

export const usePostsStore = create<PostsState>()((set, get) => ({
  posts: [],
  loading: false,
  error: null,
  fetchPosts: async () => {
    if (get().loading) return;
    const revision = ++fetchRevision;
    set({ loading: true, error: null });
    try {
      const posts = await getPosts();
      if (revision === fetchRevision) set({ posts, loading: false, error: null });
    } catch (error) {
      if (revision === fetchRevision) set({ loading: false, error: errorMessage(error) });
    }
  },
  addPost: async (title, content) => {
    const created = await createPost({ title, content });
    fetchRevision += 1;
    set((state) => ({
      posts: [created, ...state.posts.filter((post) => post.id !== created.id)],
      loading: false,
      error: null,
    }));
  },
  editPost: async (id, title, content) => {
    const updated = await updatePost(id, { title, content });
    fetchRevision += 1;
    set((state) => ({
      posts: state.posts.some((post) => post.id === id)
        ? state.posts.map((post) => post.id === id ? updated : post)
        : [updated, ...state.posts],
      loading: false,
      error: null,
    }));
  },
  removePost: async (id) => {
    await deletePost(id);
    fetchRevision += 1;
    set((state) => ({
      posts: state.posts.filter((post) => post.id !== id),
      loading: false,
      error: null,
    }));
  },
}));
