import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getPosts,
  createPost,
  updatePost,
  deletePost,
  Post,
  PostPayload,
} from '../api';

const MY_POSTS_KEY = 'myCreatedPostIds';

type PostsState = {
  posts: Post[];
  myLocalIds: number[];
  loading: boolean;
  error: string | null;
  fetchPosts: (silent?: boolean) => Promise<void>;
  addPost: (payload: PostPayload) => Promise<Post>;
  editPost: (id: number, payload: PostPayload) => Promise<Post>;
  removePost: (id: number) => Promise<void>;
  resetPosts: () => Promise<void>;
};

export const usePostsStore = create<PostsState>((set,get) => ({
  posts: [],
  myLocalIds: [],
  loading: false,
  error: null,

  fetchPosts: async (silent = false) => {
    if (!silent) {
      set({ loading: true, error: null });
    } else {
      set({ error: null });
    }

    try {
      const [data, rawLocalIds] = await Promise.all([
        getPosts(),
        AsyncStorage.getItem(MY_POSTS_KEY),
      ]);
      set({
        posts: data,
        myLocalIds: rawLocalIds ? JSON.parse(rawLocalIds) : [],
      });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Не удалось загрузить посты',
      });
    } finally {
      if (!silent) {
        set({ loading: false });
      }
    }
  },

  addPost: async (payload) => {
    const newPost = await createPost(payload);
    set((state) => ({
      posts: [newPost, ...state.posts],
      myLocalIds: state.myLocalIds.includes(newPost.id)
        ? state.myLocalIds
        : [...state.myLocalIds, newPost.id],
    }));
    return newPost;
  },

  editPost: async (id, payload) => {
    const updated = await updatePost(id, payload);
    set((state) => ({
      posts: state.posts.map((item) => (item.id === id ? updated : item)),
    }));
    return updated;
  },

  removePost: async (id) => {
    // 1. Сохраняем снимок состояния до удаления
    const prevPosts = get().posts;
    const prevMyLocalIds = get().myLocalIds;

    // 2. Оптимистично удаляем пост из списка сразу
    set({
        posts: prevPosts.filter((item) => item.id !== id),
        myLocalIds: prevMyLocalIds.filter((postId) => postId !== id),
    });

    try {
        // 3. Отправляем запрос на сервер
        await deletePost(id);
    } catch (error) {
        // 4. Откат при ошибке: возвращаем пост на место
        set({
        posts: prevPosts,
        myLocalIds: prevMyLocalIds,
        });
        throw error;
    }
    },
  resetPosts: async () => {
    await AsyncStorage.removeItem(MY_POSTS_KEY);
    set({
        posts: [],
        myLocalIds: [],
        loading: false,
        error: null,
    });
    },
}));
