const fs = require('node:fs');
const path = require('node:path');

// Serve the WASM from the installed package in development and static web exports.
const wasm = path.join(__dirname, 'public', 'wllama.wasm');
fs.mkdirSync(path.dirname(wasm), { recursive: true });
fs.copyFileSync(require.resolve('@wllama/wllama/esm/single-thread/wllama.wasm'), wasm);
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
const previous = config.server.enhanceMiddleware;
const target = 'http://185.233.185.109:8080/api/v1';

// The course API does not handle CORS preflight. Forward only known routes.
config.server.enhanceMiddleware = (middleware, server) => {
  const next = previous ? previous(middleware, server) : middleware;
  return async (req, res, done) => {
    if (!req.url.startsWith('/course-api/')) return next(req, res, done);
    const route = req.url.slice('/course-api'.length);
    const allowed = {
      GET: /^\/(auth\/me|posts(\/\d+)?)$/,
      POST: /^\/(auth\/(login|register)|posts)$/,
      PUT: /^\/posts\/\d+$/,
      DELETE: /^\/posts\/\d+$/,
    };
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    const fail = (status, error) => {
      res.statusCode = status;
      res.end(JSON.stringify({ error }));
    };
    if (!allowed[req.method]?.test(route)) return fail(404, 'Нет такого маршрута');
    if (req.headers.origin && !['http://', 'https://'].some(s => s + req.headers.host === req.headers.origin))
      return fail(403, 'Запрос с другого сайта');
    try {
      const headers = {};
      if (req.headers.authorization) headers.Authorization = req.headers.authorization;
      let body;
      if (['POST', 'PUT'].includes(req.method)) {
        if (!req.headers['content-type']?.startsWith('application/json')) return fail(415, 'Ожидается JSON');
        headers['Content-Type'] = 'application/json';
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 1048576) return fail(413, 'Слишком большой запрос');
          chunks.push(chunk);
        }
        body = Buffer.concat(chunks);
      }
      const result = await fetch(target + route, {
        method: req.method, headers, body, redirect: 'error', signal: AbortSignal.timeout(12000),
      });
      const data = await result.text();
      res.statusCode = result.status;
      res.end(data);
    } catch {
      fail(502, 'Нет связи с учебным API');
    }
  };
};
module.exports = config;
