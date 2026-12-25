import { create } from 'zustand';

import { createPost, deletePost, getPost, getPosts, updatePost, type Post } from '../api';
import { isMine } from '../student';

type PostsState = {
  posts: Post[];
  loading: boolean;
  loaded: boolean;
  error: string;
  fetchPosts: () => Promise<void>;
  fetchPost: (id: number, signal: AbortSignal) => Promise<Post>;
  addPost: (title: string, content: string, signal: AbortSignal) => Promise<Post>;
  editPost: (id: number, title: string, content: string, signal: AbortSignal) => Promise<void>;
  removePost: (id: number, signal: AbortSignal) => Promise<void>;
  reset: () => void;
};

const initial = { posts: [] as Post[], loading: false, loaded: false, error: '' };
let feedRequest: AbortController | undefined;
let sessionVersion = 0;
let mutationVersion = 0;

function stopFeedRequest() {
  feedRequest?.abort();
  feedRequest = undefined;
}

export const usePostsStore = create<PostsState>()((set, get) => {
  function requireOwnPost(id: number) {
    const post = get().posts.find((item) => item.id === id);
    if (!post || !isMine(post)) throw new Error('Это действие доступно для своей записи.');
  }

  function applyMutation(version: number, change: (posts: Post[]) => Post[]) {
    if (sessionVersion !== version) return;
    mutationVersion++;
    stopFeedRequest();
    set(({ posts }) => ({ posts: change(posts), loading: false }));
  }

  return {
    ...initial,
    async fetchPosts() {
      if (feedRequest) return;
      const controller = new AbortController();
      feedRequest = controller;
      const timeout = setTimeout(() => controller.abort(), 12000);
      set({ loading: true, error: '' });
      try {
        const posts = await getPosts(controller.signal);
        if (feedRequest === controller) set({ posts, loaded: true });
      } catch (error) {
        if (feedRequest === controller) {
          set({ error: controller.signal.aborted ? 'Сервер долго отвечает. Попробуй ещё раз.' :
            error instanceof TypeError ? 'Не удалось подключиться к серверу курса.' :
              error instanceof Error ? error.message : 'Не удалось загрузить ленту.' });
        }
      } finally {
        clearTimeout(timeout);
        if (feedRequest === controller) {
          feedRequest = undefined;
          set({ loading: false });
        }
      }
    },
    async fetchPost(id, signal) {
      const version = sessionVersion;
      const revision = mutationVersion;
      const post = await getPost(id, signal);
      if (sessionVersion === version && mutationVersion === revision && !signal.aborted) {
        set(({ posts }) => ({
          posts: posts.some((item) => item.id === id)
            ? posts.map((item) => item.id === id ? post : item)
            : [...posts, post],
        }));
      }
      return post;
    },
    async addPost(title, content, signal) {
      const version = sessionVersion;
      const post = await createPost(title, content, signal);
      applyMutation(version, (posts) => [post, ...posts.filter(({ id }) => id !== post.id)]);
      return post;
    },
    async editPost(id, title, content, signal) {
      requireOwnPost(id);
      const version = sessionVersion;
      const post = await updatePost(id, title, content, signal);
      applyMutation(version, (posts) => posts.map((item) => item.id === id ? post : item));
    },
    async removePost(id, signal) {
      requireOwnPost(id);
      const version = sessionVersion;
      await deletePost(id, signal);
      applyMutation(version, (posts) => posts.filter((item) => item.id !== id));
    },
    reset() {
      sessionVersion++;
      stopFeedRequest();
      set(initial);
    },
  };
});
