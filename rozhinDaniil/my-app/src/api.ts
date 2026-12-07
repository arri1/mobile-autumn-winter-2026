export interface Post {
  id: number;
  title: string;
  content: string;
  created_at: string;
}

const base = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
let posts: Post[] = [{
  id: 1, title: 'Первая запись', created_at: new Date().toISOString(),
  content: 'Это локальная лента. Создайте запись кнопкой «Новый». После перезапуска приложения изменения исчезнут.',
}];
let nextId = 2;

function request<T>(path: string): Promise<T>;
function request(path: string, method: 'POST' | 'PUT' | 'DELETE', body?: object): Promise<void>;
async function request(path: string, method = 'GET', body?: object): Promise<unknown> {
  const response = await fetch(`${base}/posts${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Ошибка сервера (${response.status})`);
  return method === 'GET' ? response.json() : undefined;
}

export async function getPosts(): Promise<Post[]> {
  return base ? request<Post[]>('') : [...posts];
}

export async function getPost(id: number): Promise<Post> {
  if (base) return request<Post>(`/${id}`);
  const post = posts.find(p => p.id === id);
  if (!post) throw new Error('Запись не найдена');
  return post;
}

export async function createPost(title: string, content: string) {
  if (base) return request('', 'POST', { title, content });
  posts.unshift({ id: nextId++, title, content, created_at: new Date().toISOString() });
}

export async function updatePost(id: number, title: string, content: string) {
  if (base) return request(`/${id}`, 'PUT', { title, content });
  const post = await getPost(id);
  Object.assign(post, { title, content });
}

export async function deletePost(id: number) {
  if (base) return request(`/${id}`, 'DELETE');
  posts = posts.filter(p => p.id !== id);
}
