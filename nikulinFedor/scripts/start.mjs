import { createServer } from 'node:http';
import { randomUUID, scryptSync } from 'node:crypto';
import { createRequire } from 'node:module';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const port = '8083';
const hash = (password, salt) => scryptSync(password, salt, 32).toString('hex');

const accounts = new Map([['demo@example.test', { id: 1, salt: 'demo', digest: hash('campus-demo', 'demo') }]]);
const sessions = new Map();
const stamp = () => new Date().toISOString();
const posts = [
  { id: 2, title: 'Куратор: Первая встреча в КФЕН', content: 'Сбор у главного входа. Схемы этажей доступны во вкладке «Кампус».', created_at: stamp() },
  { id: 1, title: 'Никулин: Проверяем ленту курса', content: 'Эту тестовую запись можно открыть и отредактировать.', created_at: stamp() },
];
let sequence = 2;

createServer(async (req, res) => {
  if (req.headers.origin) {
    if (!['http://localhost:' + port, 'http://127.0.0.1:' + port].includes(req.headers.origin)) {
      return res.writeHead(403).end();
    }
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }
  const send = (status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(data === undefined ? undefined : JSON.stringify(data));
  };
  const path = req.url?.replace('/api/v1', '');
  if (req.method === 'OPTIONS') return send(204);
  try {
    if (path === '/auth/me') {
      const user = sessions.get(req.headers.authorization?.replace('Bearer ', ''));
      return user ? send(200, user) : send(401, {});
    }
    let body;
    if (req.method === 'POST' || req.method === 'PUT') {
      let raw = '';
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 65536) return send(413, {});
      }
      body = JSON.parse(raw);
    }
    if (path === '/auth/login' || path === '/auth/register') {
      const { email, password } = body;
      if (typeof email !== 'string' || typeof password !== 'string' || password.length < 6) return send(400, {});
      const registering = path === '/auth/register';
      if (registering) {
        if (accounts.has(email)) return send(409, {});
        const salt = randomUUID();
        accounts.set(email, { id: accounts.size + 1, salt, digest: hash(password, salt) });
      }
      const account = accounts.get(email);
      if (!account || account.digest !== hash(password, account.salt)) return send(401, {});
      const user = { id: account.id, email };
      const token = randomUUID();
      sessions.set(token, user);
      return send(registering ? 201 : 200, { token, user });
    }
    if (path === '/posts') {
      if (req.method === 'GET') return send(200, posts);
      if (req.method === 'POST') {
        const post = { id: ++sequence, title: body.title, content: body.content, created_at: stamp() };
        posts.unshift(post);
        return send(201, post);
      }
    }
    const match = path?.match(/^\/posts\/(\d+)$/);
    if (match) {
      const index = posts.findIndex(({ id }) => id === Number(match[1]));
      if (index < 0) return send(404, {});
      if (req.method === 'GET') return send(200, posts[index]);
      if (req.method === 'PUT') {
        posts[index] = { ...posts[index], title: body.title, content: body.content, updated_at: stamp() };
        return send(200, posts[index]);
      }
      if (req.method === 'DELETE') {
        posts.splice(index, 1);
        return send(204);
      }
    }
    send(404, {});
  } catch {
    send(400, {});
  }
}).listen(8787, '127.0.0.1', function () {
  const sdk = join(homedir(), 'AppData', 'Local', 'Android', 'Sdk');
  if (process.platform === 'win32' && existsSync(sdk)) process.env.ANDROID_HOME ??= sdk;
  if (process.argv.includes('--android')) {
    const adb = process.env.ANDROID_HOME ? join(process.env.ANDROID_HOME, 'platform-tools', 'adb') : 'adb';
    const result = spawnSync(adb, ['reverse', 'tcp:8787', 'tcp:8787'], { stdio: 'inherit' });
    if (result.status !== 0) {
      console.error('Запусти один эмулятор в Device Manager и проверь путь к Android SDK.');
      this.close();
      process.exitCode = 1;
      return;
    }
  }
  const url = 'http://127.0.0.1:8787/api/v1';
  const cli = createRequire(import.meta.url).resolve('expo/bin/cli');
  console.log('Локальные данные до остановки сервера. Для входа используйте тестовый аккаунт.');
  const expo = spawn(process.execPath, [cli, 'start', '--localhost', '--port', port, ...process.argv.slice(2)], {
    stdio: 'inherit',
    env: { ...process.env, EXPO_PUBLIC_POSTS_API_URL: url, EXPO_PUBLIC_AUTH_API_URL: url },
  });
  expo.on('exit', (code) => {
    this.close();
    process.exitCode = code ?? 1;
  });
});
