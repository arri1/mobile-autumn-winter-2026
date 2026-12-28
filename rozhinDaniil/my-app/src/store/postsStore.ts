import { create } from 'zustand';
import * as api from '../api';

type PostsState = {
  posts: api.Post[];
  loading: boolean;
  loaded: boolean;
  error: string | null;
  fetchPosts: () => Promise<void>;
  addPost: (title: string, content: string) => Promise<void>;
  editPost: (id: number, title: string, content: string) => Promise<void>;
  removePost: (id: number) => Promise<void>;
  reset: () => void;
};

const initial = { posts: [], loading: false, loaded: false, error: null };

export const usePostsStore = create<PostsState>()((set, get) => {
  // Ответы предыдущей сессии и устаревшие GET не должны менять текущую ленту.
  let session = 0;
  let revision = 0;

  async function mutate<T>(request: Promise<T>, update: (posts: api.Post[], result: T) => api.Post[]) {
    const current = session;
    const result = await request;
    if (session !== current) return;
    revision++;
    set(s => ({ posts: update(s.posts, result), loading: false, error: null }));
  }

  return {
    ...initial,
    reset() {
      session++;
      revision++;
      set(initial);
    },
    async fetchPosts() {
      if (get().loading) return;
      const current = ++revision;
      set({ loading: true, error: null });
      try {
        const posts = await api.getPosts();
        if (revision === current) set({ posts, loaded: true, loading: false });
      } catch (e) {
        if (revision === current) set({
          loading: false, error: e instanceof Error ? e.message : 'Не удалось загрузить посты',
        });
      }
    },
    addPost: (title, content) => mutate(api.createPost(title, content),
      (posts, created) => [created, ...posts.filter(post => post.id !== created.id)]),
    editPost: (id, title, content) => mutate(api.updatePost(id, title, content),
      (posts, updated) => posts.map(post => post.id === id ? { ...post, ...updated } : post)),
    removePost: id => mutate(api.deletePost(id), posts => posts.filter(post => post.id !== id)),
  };
});

