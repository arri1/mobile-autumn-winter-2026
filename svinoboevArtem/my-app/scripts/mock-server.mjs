// Локальный двойник go-server: те же пути, коды ответов и тексты ошибок. Нужен, когда сервер курса недоступен.
// Запуск: node scripts/mock-server.mjs [порт], потом EXPO_PUBLIC_API_URL=http://localhost:8088/api/v1 npx expo start
// Проверка сбоев: /__set?delay=3000 замедлит ответы, /__set?failDelete=1 не даст удалить пост.
import http from 'node:http';

const port = Number(process.argv[2] ?? 8088);
const ago = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

let posts = [
  ['Сдал седьмую пару · Свинобоев', 'Вход и посты теперь лежат в Zustand, список обновляется без повторного запроса.', 0.1],
  ['Кто дежурит в пятницу?', 'Нужен один человек, чтобы открыть кабинет к 8:00. Ключ на вахте, расписаться в журнале.', 0.6],
  ['Где взять раздатку к шестой паре', 'Лежит в папке curs/para6, там же ссылка на модель.', 1.2],
  ['Модель помещается в телефон · Свинобоев', 'Qwen 0.5B весит 491 МБ и отвечает без интернета. Проверил в самолётном режиме, всё работает.', 2.4],
  ['Потерялась зарядка', 'Белая, USB-C, 20 ватт. Если видели, положите на второй стол.', 3.5],
  ['Expo Go не видит компьютер', 'Помогло включить один и тот же Wi-Fi на телефоне и ноутбуке и перезапустить Metro.', 5.1],
  ['Расписание на январь', 'После каникул собираемся четырнадцатого. Первая пара начинается в 9:50, аудитория прежняя.', 6.3],
  ['Спасибо за розетки', 'У окна теперь работают все четыре. Ноутбуки больше не тянем через проход.', 9],
].map(([title, content, days], i) => ({
  id: 40 - i,
  title,
  content,
  created_at: ago(days),
  updated_at: ago(days),
}));
let nextId = 41;
const users = new Map();
const settings = { delay: 250, failDelete: 0 };

async function readBody(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const server = http.createServer(async (req, res) => {
  const body = await readBody(req);
  const url = new URL(req.url, 'http://localhost');
  const send = (status, data) =>
    setTimeout(() => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(data === undefined ? '' : JSON.stringify(data));
    }, settings.delay);

  if (url.pathname === '/__set') {
    for (const [key, value] of url.searchParams) settings[key] = Number(value);
    return send(200, settings);
  }
  if (url.pathname === '/health') return send(200, { status: 'ok' });

  const auth = url.pathname.match(/^\/api\/v1\/auth\/(login|register)$/);
  if (auth && req.method === 'POST') return authorize(auth[1], body, send);

  if (url.pathname === '/api/v1/posts') {
    if (req.method === 'GET') return send(200, posts);
    if (!body.title || !body.content) return send(400, { error: 'нужны title и content' });
    const post = { id: nextId++, title: body.title, content: body.content, created_at: ago(0), updated_at: ago(0) };
    posts = [post, ...posts];
    return send(201, post);
  }

  const id = Number(url.pathname.match(/^\/api\/v1\/posts\/(\d+)$/)?.[1]);
  const post = posts.find((p) => p.id === id);
  if (!post) return send(404, { error: id ? 'пост не найден' : 'не найдено' });
  if (req.method === 'PUT') Object.assign(post, { title: body.title, content: body.content, updated_at: ago(0) });
  if (req.method === 'DELETE') {
    if (settings.failDelete) return send(500, { error: 'не удалось удалить пост' });
    posts = posts.filter((p) => p.id !== id);
    return send(204);
  }
  send(200, post);
});

// Пароли тут не проверяются: подойдёт любой, а wrong1 изображает ошибку.
function authorize(action, { email = '', password = '' }, send) {
  const login = email.trim().toLowerCase();
  const isRegister = action === 'register';
  if (!/^\S+@\S+\.\S+$/.test(login) || password.length < (isRegister ? 6 : 1)) {
    return send(400, { error: isRegister ? 'нужны email и пароль (минимум 6 символов)' : 'нужны email и пароль' });
  }
  if (password === 'wrong1') return send(401, { error: 'неверный email или пароль' });
  if (isRegister && users.has(login)) return send(409, { error: 'такой email уже зарегистрирован' });
  if (!users.has(login)) users.set(login, { id: users.size + 1, email: login, created_at: ago(0) });
  send(isRegister ? 201 : 200, { user: users.get(login), token: 'local-test-token' });
}

server.listen(port, () => console.log(`Сервер-двойник на http://localhost:${port}/api/v1`));
