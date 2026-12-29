const BASE_URL = 'http://185.233.185.109:8080/api/v1';
export const MY_SURNAME = 'Филиппов';
let readAccessToken: () => string | null = () => null;

export function configureAccessTokenProvider(provider: () => string | null) {
  readAccessToken = provider;
}

export type User = {
  id: number;
  email: string;
  created_at?: string;
};

export type AuthResult = {
  token: string;
  user: User;
};

export type Credentials = {
  email: string;
  password: string;
};

export type Post = {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

export type PostInput = Pick<Post, 'title' | 'content'>;

export function isMine(post: Pick<Post, 'title'>): boolean {
  return post.title.toLowerCase().includes(MY_SURNAME.toLowerCase());
}

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isUser(value: unknown): value is User {
  if (!isRecord(value)) return false;
  return typeof value.id === 'number' && Number.isInteger(value.id) &&
    typeof value.email === 'string' &&
    (value.created_at === undefined || typeof value.created_at === 'string');
}

function isPost(value: unknown): value is Post {
  if (!isRecord(value)) return false;
  return typeof value.id === 'number' && Number.isInteger(value.id) &&
    typeof value.title === 'string' && typeof value.content === 'string' &&
    typeof value.created_at === 'string' && typeof value.updated_at === 'string';
}

async function request(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const token = readAccessToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return fetch(`${BASE_URL}${path}`, { ...init, headers });
}

async function getJson(response: Response): Promise<unknown> {
  if (!response.ok) {
    let message = `Ошибка сервера: ${response.status}`;
    try {
      const body: unknown = await response.json();
      if (isRecord(body) && typeof body.error === 'string') message = body.error;
    } catch {
      // Error responses may have an empty or non-JSON body.
    }
    throw new ApiError(message, response.status);
  }

  try {
    return await response.json();
  } catch {
    throw new Error('Сервер вернул некорректный ответ');
  }
}

function isAuthResult(value: unknown): value is AuthResult {
  return isRecord(value) && typeof value.token === 'string' &&
    value.token.length > 0 && isUser(value.user);
}

async function authenticate(path: '/auth/login' | '/auth/register', credentials: Credentials): Promise<AuthResult> {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });
  const data = await getJson(response);
  if (!isAuthResult(data)) throw new Error('Сервер вернул некорректные данные авторизации');
  return data;
}

export function login(credentials: Credentials): Promise<AuthResult> {
  return authenticate('/auth/login', credentials);
}

export function register(credentials: Credentials): Promise<AuthResult> {
  return authenticate('/auth/register', credentials);
}

export async function getCurrentUser(signal?: AbortSignal): Promise<User> {
  const response = await request('/auth/me', { signal });
  const data = await getJson(response);
  if (!isUser(data)) throw new Error('Сервер вернул некорректные данные пользователя');
  return data;
}

async function sendPost(path: string, method: 'POST' | 'PUT', input: PostInput): Promise<Post> {
  const response = await request(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await getJson(response);
  if (!isPost(data)) throw new Error('Сервер вернул пост в неизвестном формате');
  return data;
}

export async function getPosts(signal?: AbortSignal): Promise<Post[]> {
  const response = await request('/posts', { signal });
  const data = await getJson(response);
  if (!Array.isArray(data) || !data.every(isPost)) {
    throw new Error('Сервер вернул список постов в неизвестном формате');
  }
  return data;
}

export async function getPost(id: number, signal?: AbortSignal): Promise<Post> {
  const response = await request(`/posts/${id}`, { signal });
  const data = await getJson(response);
  if (!isPost(data)) throw new Error('Сервер вернул пост в неизвестном формате');
  return data;
}

export function createPost(input: PostInput): Promise<Post> {
  return sendPost('/posts', 'POST', input);
}

export function updatePost(id: number, input: PostInput): Promise<Post> {
  return sendPost(`/posts/${id}`, 'PUT', input);
}

export async function deletePost(id: number): Promise<void> {
  const response = await request(`/posts/${id}`, { method: 'DELETE' });
  if (response.ok) return;
  await getJson(response);
}