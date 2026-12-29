import { request } from './auth';

export interface Post {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at?: string;
}

export async function getPosts(): Promise<Post[]> {
  const posts = await request('posts');
  if (posts === null) return [];
  if (!Array.isArray(posts)) throw new Error('Сервер не вернул список записей');
  return posts;
}

function savedPost(post: Post): Post {
  if (!post?.id) throw new Error('Сервер не вернул сохранённый пост');
  return post;
}

export async function createPost(title: string, content: string) {
  return savedPost(await request('posts', { method: 'POST', body: JSON.stringify({ title, content }) }));
}

export async function updatePost(id: number, title: string, content: string) {
  return savedPost(await request('posts/' + id, { method: 'PUT', body: JSON.stringify({ title, content }) }));
}

export async function deletePost(id: number) {
  await request('posts/' + id, { method: 'DELETE' });
}
