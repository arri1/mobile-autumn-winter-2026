const BASE_URL = 'http://185.233.185.109:8080/api/v1';

export type Post = {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

export type PostInput = {
  title: string;
  content: string;
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`Ошибка ${res.status}`);
  // DELETE может вернуть 204 без тела
  if (res.status === 204) return undefined as T;
  return res.json();
}

export function getPosts(): Promise<Post[]> {
  return request<Post[]>('/posts');
}

export function getPost(id: number): Promise<Post> {
  return request<Post>(`/posts/${id}`);
}

export function createPost(data: PostInput): Promise<Post> {
  return request<Post>('/posts', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updatePost(id: number, data: PostInput): Promise<Post> {
  return request<Post>(`/posts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deletePost(id: number): Promise<void> {
  return request<void>(`/posts/${id}`, { method: 'DELETE' });
}

export type AuthResponse = {
  token: string;
  user: { name: string; email: string };
};

export async function loginApi(email: string, password: string): Promise<AuthResponse> {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  
  if (!email.includes('@')) throw new Error('Некорректный email');
  if (password.length < 4) throw new Error('Пароль должен быть больше 4 символов');

  return { 
    token: 'fake-jwt-token-123', 
    user: { name: email.split('@')[0], email } 
  };
}

export async function registerApi(name: string, email: string, password: string): Promise<AuthResponse> {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  
  if (password.length < 4) throw new Error('Пароль слишком короткий');

  return { 
    token: 'fake-jwt-token-123', 
    user: { name, email } 
  };
}