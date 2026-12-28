import { create } from 'zustand';
import { createPost, deletePost, getPosts, updatePost, type Post } from '../api';

type PostsState = {
  posts: Post[];
  loading: boolean;
  error: string | null;
  fetchPosts: () => Promise<void>;
  addPost: (title: string, content: string) => Promise<void>;
  editPost: (id: number, title: string, content: string) => Promise<void>;
  removePost: (id: number) => Promise<void>;
  reset: () => void;
};

export const usePostsStore = create<PostsState>()((set, get) => {
  // После выхода игнорируем ответы прошлого сеанса.
  let session = 0;
  let revision = 0;
  function commit(owner: number, change: (posts: Post[]) => Post[]) {
    if (owner !== session) return;
    revision++;
    set({ posts: change(get().posts), loading: false, error: null });
  }
  return {
    posts: [], loading: false, error: null,
    reset() {
      session++;
      revision++;
      set({ posts: [], loading: false, error: null });
    },
    async fetchPosts() {
      if (get().loading) return;
      const request = ++revision;
      set({ loading: true, error: null });
      try {
        const posts = await getPosts();
        if (request === revision) set({ posts, loading: false });
      } catch (e) {
        if (request === revision) set({
          loading: false, error: e instanceof Error ? e.message : 'Не удалось загрузить посты',
        });
      }
    },
    async addPost(title, content) {
      const owner = session;
      const post = await createPost(title, content);
      commit(owner, posts => [post, ...posts]);
    },
    async editPost(id, title, content) {
      const owner = session;
      const post = await updatePost(id, title, content);
      commit(owner, posts => posts.map(item => item.id === id ? post : item));
    },
    async removePost(id) {
      const owner = session;
      await deletePost(id);
      commit(owner, posts => posts.filter(item => item.id !== id));
    },
  };
});
