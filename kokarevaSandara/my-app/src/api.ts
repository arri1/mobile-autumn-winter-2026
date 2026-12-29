import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from './store/authStore'; // проверьте путь до store/authStore

const BASE_URL = 'http://185.233.185.109:8080/api/v1';
const MY_POSTS_KEY = 'myCreatedPostIds';

export type Post = {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

export type User = {
  id: number;
  email: string;
  created_at: string;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type PostPayload = {
  title: string;
  content: string;
};

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.error || data.detail || `Ошибка входа (${res.status})`);
  }
  return data;
}

export async function registerUser(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.error || data.detail || `Ошибка регистрации (${res.status})`);
  }
  return data;
}

// Вспомогательная функция: берет токен напрямую из Zustand-стора
function getAuthHeaders(): Record<string, string> {
  const token = useAuthStore.getState().token;

  if (!token) {
    throw new Error('Вы не авторизованы. Войдите в аккаунт.');
  }

  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export async function getPosts(): Promise<Post[]> {
  const res = await fetch(`${BASE_URL}/posts`);
  if (!res.ok) throw new Error(`Ошибка ${res.status}`);
  return res.json();
}

export async function getPost(id: number): Promise<Post> {
  const res = await fetch(`${BASE_URL}/posts/${id}`);
  if (!res.ok) throw new Error(`Ошибка ${res.status}`);
  return res.json();
}

export async function createPost(payload: PostPayload): Promise<Post> {
  const headers = getAuthHeaders();

  const res = await fetch(`${BASE_URL}/posts`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    if (res.status === 401) {
      useAuthStore.getState().logout();
      throw new Error('Сессия истекла. Войдите в аккаунт заново.');
    }
    throw new Error(data.message || data.error || `Ошибка создания поста (${res.status})`);
  }

  // Сохраняем ID созданного поста в локальный список
  const raw = await AsyncStorage.getItem(MY_POSTS_KEY);
  const myIds: number[] = raw ? JSON.parse(raw) : [];
  if (!myIds.includes(data.id)) {
    myIds.push(data.id);
    await AsyncStorage.setItem(MY_POSTS_KEY, JSON.stringify(myIds));
  }

  return data;
}

export async function isMyPostLocal(postId: number): Promise<boolean> {
  const raw = await AsyncStorage.getItem(MY_POSTS_KEY);
  const myIds: number[] = raw ? JSON.parse(raw) : [];
  return myIds.includes(postId);
}

// Обновление поста (с передачей JWT-токена)
export async function updatePost(id: number, payload: PostPayload): Promise<Post> {
  const headers = getAuthHeaders();

  const res = await fetch(`${BASE_URL}/posts/${id}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    if (res.status === 401) {
      useAuthStore.getState().logout();
      throw new Error('Сессия истекла. Войдите в аккаунт заново.');
    }
    if (res.status === 403) {
      throw new Error('Вы не можете редактировать чужой пост.');
    }
    throw new Error(data.message || data.error || `Ошибка обновления поста (${res.status})`);
  }

  return data;
}

export async function deletePost(id: number): Promise<void> {
  const headers = getAuthHeaders();
  const res = await fetch(`${BASE_URL}/posts/${id}`, {
    method: 'DELETE',
    headers,
  });
  if (!res.ok) {
    if (res.status === 401) {
      useAuthStore.getState().logout();
      throw new Error('Сессия истекла. Войдите в аккаунт заново.');
    }
    if (res.status === 403) {
      throw new Error('Вы не можете удалить чужой пост.');
    }

    let errorMessage = `Ошибка удаления поста (${res.status})`;
    try {
      const data = await res.json();
      errorMessage = data.message || data.error || errorMessage;
    } catch {
      // Игнорируем ошибку парсинга, если тело ответа пустое
    }

    throw new Error(errorMessage);
  }
  // Опционально: убираем ID удалённого поста из локального кэша «моих постов»
  const raw = await AsyncStorage.getItem(MY_POSTS_KEY);
  if (raw) {
    const myIds: number[] = JSON.parse(raw);
    const filtered = myIds.filter((postId) => postId !== id);
    await AsyncStorage.setItem(MY_POSTS_KEY, JSON.stringify(filtered));
  }
}
