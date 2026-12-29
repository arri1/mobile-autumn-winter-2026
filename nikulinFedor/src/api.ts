const baseUrl = (process.env.EXPO_PUBLIC_POSTS_API_URL || 'http://185.233.185.109:8080/api/v1').replace(/\/+$/, '');
const authBaseUrl = (process.env.EXPO_PUBLIC_AUTH_API_URL || baseUrl).replace(/\/+$/, '');

export type User = { id: number; email: string };
export type Session = { user: User; token: string };

export class SessionExpired extends Error {}

function isUser(value: unknown): value is User {
  return typeof value === 'object' && value !== null &&
    'id' in value && Number.isSafeInteger(value.id) &&
    'email' in value && typeof value.email === 'string';
}

export function isSession(value: unknown): value is Session {
  return typeof value === 'object' && value !== null &&
    'user' in value && isUser(value.user) &&
    'token' in value && typeof value.token === 'string' && value.token.length > 0;
}

export const usesCourseHttp = authBaseUrl === 'http://185.233.185.109:8080/api/v1';
export const localDemo = __DEV__ && authBaseUrl === 'http://127.0.0.1:8787/api/v1' && baseUrl === authBaseUrl;
const loopback = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?:\/|$)/.test(authBaseUrl);
export const authEnabled = authBaseUrl.startsWith('https://') || (__DEV__ && (
  loopback || (usesCourseHttp && process.env.EXPO_PUBLIC_ALLOW_INSECURE_COURSE_AUTH === '1')
));

async function authRequest(path: string, options: RequestInit) {
  if (!authEnabled) throw new Error('Для входа укажи HTTPS-адрес учебного API.');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${authBaseUrl}/auth${path}`, { ...options, signal: controller.signal });
    if (response.status === 401 || (path === '/me' && response.status === 404)) {
      throw new SessionExpired(path === '/me' ? 'Сессия истекла.' : 'Проверь почту и пароль.');
    }
    if (response.status === 409) throw new Error('Эта почта уже зарегистрирована. Попробуй войти.');
    if (response.status === 400) throw new Error('Проверь почту и пароль в форме.');
    if (!response.ok) throw new Error(`Сервер входа вернул ошибку ${response.status}.`);
    return await response.json() as unknown;
  } catch (error) {
    if (controller.signal.aborted) throw new Error('Сервер входа долго отвечает. Попробуй ещё раз.');
    if (error instanceof TypeError) throw new Error('Не удалось подключиться к серверу входа.');
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export async function authenticate(mode: 'login' | 'register', email: string, password: string) {
  const data = await authRequest(`/${mode}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!isSession(data)) throw new Error('Сервер не вернул данные сессии.');
  return data;
}

export async function getSessionUser(token: string) {
  const data = await authRequest('/me', { headers: { Authorization: `Bearer ${token}` } });
  if (!isUser(data)) throw new Error('Сервер не вернул профиль пользователя.');
  return data;
}

export type Post = {
  id: number;
  title: string;
  content: string;
  created_at: string;
};

function isPost(value: unknown): value is Post {
  if (typeof value !== 'object' || value === null) return false;
  return 'id' in value && Number.isSafeInteger(value.id) &&
    'title' in value && typeof value.title === 'string' &&
    'content' in value && typeof value.content === 'string' &&
    'created_at' in value && typeof value.created_at === 'string';
}

async function read(path: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(`${baseUrl}${path}`, { method: 'GET', signal });
  if (response.status === 404 && path !== '/posts') throw new Error('Пост не найден (404).');
  if (!response.ok) throw new Error(`Сервер вернул ошибку ${response.status}.`);
  return response.json();
}

export async function getPosts(signal: AbortSignal): Promise<Post[]> {
  const data = await read('/posts', signal);
  if (!Array.isArray(data) || !data.every(isPost)) throw new Error('Сервер вернул некорректный список постов.');
  return data;
}

export async function getPost(id: number, signal: AbortSignal): Promise<Post> {
  const data = await read(`/posts/${id}`, signal);
  if (!isPost(data) || data.id !== id) throw new Error('Сервер вернул некорректные данные поста.');
  return data;
}

export async function createPost(title: string, content: string, signal: AbortSignal): Promise<Post> {
  const response = await fetch(`${baseUrl}/posts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, content }),
    signal,
  });
  if (response.status === 400) throw new Error('Сервер отклонил пост. Проверь заголовок и текст.');
  if (!response.ok) throw new Error(`Сервер вернул ошибку ${response.status}. Проверь ленту перед повторной отправкой.`);

  const post: unknown = await response.json().catch(() => null);
  if (!isPost(post)) throw new Error('Сервер прислал неожиданный ответ. Проверь ленту перед повторной отправкой.');
  return post;
}

export async function updatePost(id: number, title: string, content: string, signal: AbortSignal): Promise<Post> {
  const response = await fetch(`${baseUrl}/posts/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, content }),
    signal,
  });
  if (response.status === 404) throw new Error('Пост не найден. Обнови ленту и попробуй снова.');
  if (response.status === 403) throw new Error('Изменять можно только свои посты.');
  if (!response.ok) throw new Error(`Сервер вернул ошибку ${response.status}.`);
  const post: unknown = await response.json().catch(() => null);
  if (!isPost(post) || post.id !== id) throw new Error('Сервер прислал неожиданный ответ после изменения поста.');
  return post;
}

export async function deletePost(id: number, signal: AbortSignal): Promise<void> {
  const response = await fetch(`${baseUrl}/posts/${id}`, { method: 'DELETE', signal });
  if (response.status === 404) throw new Error('Пост уже удалён или не найден.');
  if (response.status === 403) throw new Error('Удалять можно только свои посты.');
  if (!response.ok) throw new Error(`Сервер вернул ошибку ${response.status}.`);
}

export function formatPostDate(value: string) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return 'Дата не указана';
  return date.toLocaleString('ru-RU', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}
