import { plural } from './plural';

// Клиент API курса (go-server). Swagger: http://185.233.185.109:8080/swagger/index.html
// Адрес можно подменить: EXPO_PUBLIC_API_URL=http://localhost:8088/api/v1 npx expo start
const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://185.233.185.109:8080/api/v1';

// база общая на всю группу, свои посты отличаю по фамилии в заголовке
export const MY_SURNAME = 'Свинобоев';
const SIGNATURE = ` · ${MY_SURNAME}`;

const NO_CONNECTION = 'Нет связи';
const TIMEOUT = 15_000; // без предела запрос на плохой сети может висеть вечно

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

// Токен сюда кладёт authStore. Сам api.ts стор не импортирует, иначе файлы ссылались бы друг на друга.
let token: string | null = null;

export function setToken(next: string | null) {
  token = next;
}

function headers(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// Сервер ответил, но отказом. По коду видно, каким именно.
class ServerError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// Отправляет запрос и превращает любую неудачу в Error с понятным текстом.
async function send(path: string, init?: RequestInit): Promise<Response> {
  const options = { ...init, headers: headers(), signal: AbortSignal.timeout(TIMEOUT) };
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, options);
  } catch {
    // fetch падает сам, если до сервера не достучались или вышло время
    throw new Error(NO_CONNECTION);
  }

  if (!res.ok) {
    let message = `Ошибка ${res.status}`;
    try {
      // сервер присылает ошибку как { "error": "пост не найден" }
      const body = await res.json();
      if (body && typeof body.error === 'string') message = body.error;
    } catch {
      // тело не JSON, оставляем код ответа
    }
    throw new ServerError(message, res.status);
  }
  return res;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await send(path, init);
  try {
    return await res.json();
  } catch {
    // бывает в кафе и общаге: вместо сервера отвечает страница входа в Wi‑Fi
    throw new Error('Вместо сервера ответил кто-то другой');
  }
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
  try {
    await send(`/posts/${id}`, { method: 'DELETE' });
  } catch (e) {
    // поста уже нет на сервере: его удалили раньше, а мы об этом не узнали
    if (e instanceof ServerError && e.status === 404) return;
    throw e;
  }
}

// Причина ошибки для середины фразы: «Причина: нет связи».
export function reasonOf(e: unknown): string {
  const text = e instanceof Error ? e.message : 'неизвестная ошибка';
  return text.charAt(0).toLowerCase() + text.slice(1);
}

export function isMine(post: Post): boolean {
  return hasSurname(post.title);
}

export function hasSurname(title: string): boolean {
  return title.toLowerCase().includes(MY_SURNAME.toLowerCase());
}

// Фамилию к заголовку дописываю сам, если её там ещё нет.
export function signTitle(title: string): string {
  return hasSurname(title) ? title : `${title}${SIGNATURE}`;
}

// Обратно: на своих постах и так стоит метка «Мой», фамилия в заголовке лишняя.
export function unsignTitle(title: string): string {
  return title.endsWith(SIGNATURE) ? title.slice(0, -SIGNATURE.length) : title;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// «5 минут назад», «2 часа назад», «вчера», а что старше, числом и месяцем.
export function timeAgo(iso: string, now = new Date()): string {
  const date = new Date(iso);
  const minutes = Math.floor((now.getTime() - date.getTime()) / 60_000);
  if (minutes < 1) return 'только что';
  if (minutes < 60) return `${minutes} ${plural(minutes, 'минуту', 'минуты', 'минут')} назад`;

  const midnight = new Date(now);
  midnight.setHours(0, 0, 0, 0);
  if (date >= midnight) {
    const hours = Math.floor(minutes / 60);
    return `${hours} ${plural(hours, 'час', 'часа', 'часов')} назад`;
  }
  midnight.setDate(midnight.getDate() - 1);
  if (date >= midnight) return 'вчера';

  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  });
}
