import { useAuthStore } from './store/authStore';

// Клиент API курса (go-server). Swagger: http://185.233.185.109:8080/swagger/index.html
const BASE_URL = 'http://185.233.185.109:8080/api/v1';

// база общая на всю группу, свои посты отличаю по фамилии в заголовке
export const MY_SURNAME = 'Свинобоев';

export type Post = {
  id: number;
  title: string;
  content: string;
  created_at: string; // ISO-дата
  updated_at: string;
};

export type PostInput = {
  title: string;
  content: string;
};

export type User = {
  id: number;
  email: string;
  created_at: string;
};

type AuthResponse = { user: User; token: string };

// токен беру прямо из стора, через экраны его не передаю
function headers(): Record<string, string> {
  const token = useAuthStore.getState().token;
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// Сервер присылает ошибку как { "error": "пост не найден" } — показываю этот текст.
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, { ...init, headers: headers() });

  if (!res.ok) {
    let message = `Ошибка ${res.status}`;
    try {
      const body = await res.json();
      if (body && typeof body.error === 'string') message = body.error;
    } catch {
      // тело не JSON — оставляем код ответа
    }
    throw new Error(message);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export function login(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function register(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function getPosts(): Promise<Post[]> {
  return request<Post[]>('/posts');
}

export function getPost(id: number): Promise<Post> {
  return request<Post>(`/posts/${id}`);
}

export function createPost(input: PostInput): Promise<Post> {
  return request<Post>('/posts', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updatePost(id: number, input: PostInput): Promise<Post> {
  return request<Post>(`/posts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

// сервер отвечает 204 без тела, поэтому res.json() тут не вызываю
export async function deletePost(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/posts/${id}`, { method: 'DELETE', headers: headers() });
  if (!res.ok) throw new Error(`Ошибка ${res.status}`);
}

export function isMine(post: Post): boolean {
  return post.title.toLowerCase().includes(MY_SURNAME.toLowerCase());
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });
}
