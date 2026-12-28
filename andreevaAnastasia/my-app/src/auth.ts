import { Platform } from 'react-native';

const base = Platform.OS === 'web' ? '/course-api' : 'http://185.233.185.109:8080/api/v1';
export type Session = { login: string; token: string };
let currentToken: () => string | null = () => null;
let expire: () => void;

export function bindSession(read: typeof currentToken, onExpired: () => void) {
  currentToken = read;
  expire = onExpired;
}

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function request(path: string, options: RequestInit = {}, token = currentToken()) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const headers: Record<string, string> = {};
    if (options.body) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = 'Bearer ' + token;
    const response = await fetch(base + '/' + path, { ...options, headers, signal: controller.signal });
    const data = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) {
      if (response.status === 401 && token && currentToken() === token) expire?.();
      throw new ApiError(response.status, typeof data?.error === 'string' ? data.error : 'Ошибка сервера (' + response.status + ')');
    }
    return data;
  } catch (error) {
    if (controller.signal.aborted) throw new Error('Сервер не ответил вовремя. Повторите попытку.');
    if (error instanceof TypeError) throw new Error('Не удалось подключиться к серверу.');
    throw error;
  } finally { clearTimeout(timeout); }
}

export async function verify(token: string): Promise<Session> {
  const user = await request('auth/me', {}, token);
  if (typeof user?.email !== 'string' || !user.email.trim()) throw new Error('Не удалось проверить профиль.');
  return { login: user.email, token };
}

export async function authenticate(action: 'login' | 'register', email: string, password: string) {
  const result = await request('auth/' + action, {
    method: 'POST', body: JSON.stringify({ email: email.trim(), password }),
  }, '');
  if (typeof result?.token !== 'string' || !result.token.trim()) throw new Error('Сервер не вернул токен.');
  return verify(result.token);
}
